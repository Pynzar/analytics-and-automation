/**
 * Перенос логики листа «Реализации 1С» в JavaScript.
 * В открытой версии нет частных исключений и подбора по порядку строк.
 * Конкурирующие кандидаты остаются без назначения.
 */
function PCO_norm_(s) {
  return String(s || '').toUpperCase().replace(/Ё/g, 'Е')
    .replace(/(^|\s)(ООО|АО|ПАО|ОАО|ЗАО)(?=\s|$)/g, ' ')
    .replace(/["«»„“”\s_-]+/g, '').trim();
}

function sameParty_(a, b) {
  return ['org', 'buyer'].every(field => {
    const value = PCO_norm_(a[field]);
    return value !== '' && value === PCO_norm_(b[field]);
  });
}

function uniqueIndex_(rows) {
  const index = new Map();
  for (const row of rows) {
    if (!row.id || index.has(row.id)) throw Error('Неоднозначный ID документа');
    index.set(row.id, row);
  }
  return index;
}

function shipmentNumber_(value) {
  return String(value || '').toUpperCase().replace(/^ОТ[-\s]?/, '')
    .replace(/^0+(?=\d)/, '').replace(/\.$/, '');
}

function reconcileDocuments_(partition, invoices) {
  const docs = partition.active.concat(partition.excluded);
  const byId = uniqueIndex_(docs);
  uniqueIndex_(invoices);
  const groups = new Map();
  const key = r => JSON.stringify([PCO_norm_(r.org), PCO_norm_(r.buyer), Math.floor(r.cents / 100)]);
  for (const doc of docs) {
    if (!groups.has(key(doc))) groups.set(key(doc), []);
    groups.get(key(doc)).push(doc);
  }

  const claims = new Map();
  const assigned = invoices.map(invoice => {
    const candidates = (groups.get(key(invoice)) || []).filter(d => sameParty_(d, invoice));
    // Даты и суммы из свободного текста не считаем номерами отгрузок.
    const numbers = invoice.comment.match(/ОТ[-\s]?\d+(?![\d.,/])/gi) || [];
    if (/^\d+$/.test(invoice.comment.trim())) numbers.push(invoice.comment.trim());
    const refs = new Set(numbers.map(shipmentNumber_));
    const byNumber = candidates.filter(d => refs.has(shipmentNumber_(d.number)));
    const pool = byNumber.length ? byNumber : candidates;
    const byDay = pool.filter(d => d.day === invoice.day);
    const found = pool.length === 1 ? pool[0] : byDay.length === 1 ? byDay[0] : null;
    if (!found) {
      return { invoice: invoice.id, shipment: null, issues: [pool.length ? 'Несколько кандидатов' : 'Нет связи'] };
    }
    const issues = [];
    if (!byNumber.length) issues.push('Проверить номер');
    if (found.day !== invoice.day) issues.push('Проверить дату');
    if (found.cents !== invoice.cents) issues.push('Проверить точную сумму');
    claims.set(found.id, (claims.get(found.id) || 0) + 1);
    return { invoice: invoice.id, shipment: found.id, issues };
  });

  for (const link of assigned) {
    if (link.shipment && claims.get(link.shipment) > 1) {
      link.shipment = null;
      link.issues.push('Несколько УПД претендуют на одну отгрузку');
    }
    if (link.shipment && !byId.has(link.shipment)) throw Error('Неизвестная отгрузка');
  }
  return assigned;
}

// Сверяем распределение денег и отдельно выявляем УПД без надёжной связи.
function UNI_financeAudit_(partition, links, settlement) {
  const docs = uniqueIndex_(partition.active.concat(partition.excluded));
  const byInvoice = new Map(links.map(link => [link.invoice, link]));
  const shipments = [], pending = [];
  for (const row of settlement.invoices) {
    const link = byInvoice.get(row.invoice);
    if (!link || link.issues.length || !docs.has(link.shipment)) {
      pending.push({ invoice: row.invoice, paid: row.paid });
      continue;
    }
    const doc = docs.get(link.shipment);
    shipments.push({ number: doc.number, invoice: row.invoice, paid: row.paid,
      balance: doc.cents - row.paid });
  }
  const sumPaid = rows => rows.reduce((total, row) => total + row.paid, 0);
  return {
    shipments, pending, unmatchedEntries: settlement.review.length,
    difference: sumPaid(settlement.invoices) - sumPaid(shipments) - sumPaid(pending)
  };
}

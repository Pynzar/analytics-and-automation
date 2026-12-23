/**
 * МойСклад. Извлечено из PCO_page_, UNI_partition_, MSP_receiptInput_ и MSP_supplier_.
 * Читатель возвращает одну страницу JSON. В демо он читает локальный снимок.
 * Заказываем только нужные поля. Токены, ссылки и персональные данные не копируем.
 */
function PCO_pages_(readPage) {
  const rows = [], ids = new Set(), cursors = new Set();
  let next = '', expected;
  do {
    if (cursors.has(next)) throw Error('Повтор страницы МойСклада');
    cursors.add(next);
    const page = readPage(next);
    if (!page || !Array.isArray(page.rows) || !page.meta ||
        !Number.isSafeInteger(page.meta.size) || page.meta.size < 0) {
      throw Error('Некорректная страница МойСклада');
    }
    if (expected !== undefined && page.meta.size !== expected) {
      throw Error('Список изменился во время чтения');
    }
    expected = page.meta.size;
    for (const row of page.rows) {
      if (!row.id || ids.has(row.id)) throw Error('Пустой или повторный ID документа');
      ids.add(row.id);
      rows.push(row);
    }
    next = page.meta.nextHref || '';
    if (next && (!page.rows.length || rows.length >= expected)) {
      throw Error('Неверное продолжение выдачи');
    }
  } while (next);
  if (rows.length !== expected) throw Error('Неполная выдача документов');
  return rows;
}

function PCO_refId_(r) {
  return r && (r.id || String(r.meta && r.meta.href || '').split('/').pop()) || '';
}

function MSP_supplier_(doc, supplies) {
  const fields = doc.attributes || [];
  const values = fields.filter(a => /^приемка(?:\s*№)?$/i.test(
    a.name.trim().replace(/ё/gi, 'е')
  )).map(a => String(a.value == null ? '' : a.value).trim()).filter(Boolean);
  const manual = fields.find(a => /^поставщик!*$/i.test(a.name.trim()));
  const fallback = manual && manual.value && manual.value.name || '';
  if (!values.length) return { name: fallback, warning: '' };

  const numbers = new Set(values.join(';').split(/[;,\n]+/).map(v => v.trim()).filter(Boolean));
  const names = new Set();
  for (const number of numbers) {
    const key = JSON.stringify([PCO_refId_(doc.organization), number]);
    const hits = supplies.get(key) || [];
    // Похожие номера в разных организациях не взаимозаменяемы.
    if (hits.length !== 1 || !hits[0].agent || !hits[0].agent.name) {
      return { name: '', warning: 'Проверить приёмку' };
    }
    names.add(hits[0].agent.name);
  }
  return {
    name: [...names].sort().join(', '),
    warning: fallback && !names.has(fallback) ? 'Поставщик расходится с приёмкой' : ''
  };
}

function UNI_partition_(readPage, receipts) {
  const supplies = new Map();
  for (const row of receipts) {
    const key = JSON.stringify([PCO_refId_(row.organization), row.name]);
    if (!supplies.has(key)) supplies.set(key, []);
    supplies.get(key).push(row);
  }
  const result = { active: [], excluded: [], inactive: [] };
  const documents = PCO_pages_(readPage);
  if (!documents.length) throw Error('Источник пуст');
  for (const d of documents) {
    if (d.deleted) {
      result.inactive.push(d.id);
      continue;
    }
    if (!d.name || !d.organization || !d.organization.name || !PCO_refId_(d.organization) ||
        !d.agent || !d.agent.name || !Number.isSafeInteger(d.sum) || d.sum < 0) {
      throw Error('Проверьте реквизиты и сумму отгрузки');
    }
    const supplier = MSP_supplier_(d, supplies);
    const status = String(d.state && d.state.name || '').trim().replace(/\s+/g, ' ');
    const doc = {
      id: d.id, number: String(d.name), day: C1M_day_(d.moment.slice(0, 10)),
      org: d.organization.name, buyer: d.agent.name, order: PCO_refId_(d.customerOrder),
      cents: d.sum, status, supplier: supplier.name, warning: supplier.warning,
      carrier: d.carrier && d.carrier.name || '', cost: d.cost
    };
    const skip = /^(отказ|проблема|не разобрано|не распределено)$/i.test(status);
    (skip ? result.excluded : result.active).push(doc);
  }
  for (const group of [result.active, result.excluded]) {
    group.sort((a, b) => a.day.localeCompare(b.day) || a.number.localeCompare(b.number));
  }
  return result;
}

/**
 * Два независимых расчёта. Поступление увеличивает оплату заказа один раз.
 * Зачёт и постоплата меняют только состояние УПД. Все суммы в копейках.
 */

// Из PCO_spec_: номер, дата и при наличии номер договора в тексте платежа.
function PCO_spec_(text, loose) {
  const s = String(text || '').toUpperCase()
    .replace(/["«»„“”]/g, '').replace(/0Т(?=\s+\d)/g, 'ОТ');
  const re = /(?:СПЕЦИФИКАЦИ[ЯИЮЕ]|СПЕЦ\.?)\s*[№N]?\s*([0-9]+(?:[\/-][0-9]+)*)/;
  const m = s.match(re) || (loose ? s.match(/(?:^|№)\s*([0-9]+(?:\/[0-9]+)*)/) : null);
  if (!m) return null;
  const tail = s.slice(m.index + m[0].length);
  const number = m[1].replace(/^0+(?=\d)/, '');
  const numeric = tail.match(/^\s*(?:ОТ\s*)?(\d{1,2})[.,\/](\d{1,2})[.,\/](\d{2}|\d{4})(?!\d)/);
  const months = [
    'ЯНВАРЯ', 'ФЕВРАЛЯ', 'МАРТА', 'АПРЕЛЯ', 'МАЯ', 'ИЮНЯ',
    'ИЮЛЯ', 'АВГУСТА', 'СЕНТЯБРЯ', 'ОКТЯБРЯ', 'НОЯБРЯ', 'ДЕКАБРЯ'
  ];
  const word = tail.match(/^\s*(?:ОТ\s*)?(\d{1,2})\s+([А-Я]+)\s+(\d{4})/);
  let day, month, year;
  if (numeric) {
    day = +numeric[1];
    month = +numeric[2];
    year = +numeric[3];
    if (year < 100) year += 2000;
  } else if (word) {
    day = +word[1];
    month = months.indexOf(word[2]) + 1;
    year = +word[3];
  }
  let date = '';
  if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year >= 2000) {
    const d = new Date(Date.UTC(year, month - 1, day));
    if (d.getUTCDate() === day && d.getUTCMonth() === month - 1) {
      date = d.toISOString().slice(0, 10);
    }
  }
  const contract = (s.match(/(?:ДОГОВОР[^№]*|ДОГ[-.]?Р[^№]*|ДОГ\.?)\s*№\s*([0-9]+-[0-9]+)/) || [])[1] || '';
  return { number, date, contract };
}

// Адаптация PCO_autoPaymentModel_ и PCO_paymentModel_ без исключений по ID.
function PCO_paymentModel_(orders, receipts, bindings = []) {
  const orderMap = uniqueIndex_(orders), money = uniqueIndex_(receipts);
  const totals = new Map(orders.map(o => [o.id, 0])), manual = new Map();
  const review = [], pairs = new Set();
  for (const b of bindings) {
    const order = orderMap.get(b.order), receipt = money.get(b.receipt);
    if (!receipt || !order || !sameParty_(order, receipt)) throw Error('Привязка не соответствует сторонам');
    if (!String(b.reason || '').trim() || !Number.isSafeInteger(b.cents) || b.cents <= 0) {
      throw Error('Нужны сумма и основание привязки');
    }
    const pair = JSON.stringify([b.receipt, b.order]);
    if (pairs.has(pair)) throw Error('Повтор привязки платежа к заказу');
    pairs.add(pair);
    const used = (manual.get(b.receipt) || 0) + b.cents;
    if (used > receipt.cents) throw Error('Привязки превышают поступление');
    manual.set(b.receipt, used);
    totals.set(b.order, totals.get(b.order) + b.cents);
  }

  for (const r of receipts) {
    if (manual.has(r.id)) {
      if (manual.get(r.id) !== r.cents) review.push(r.id);
      continue; // Даже остаток ручной привязки не распределяем автоматически.
    }
    const contract = PCO_spec_(r.contract, false), purpose = PCO_spec_(r.purpose, false);
    const spec = contract || purpose;
    const conflict = contract && purpose && (contract.number !== purpose.number ||
      (contract.date && purpose.date && contract.date !== purpose.date));
    const matches = orders.filter(o => {
      const expected = PCO_spec_(o.spec, true);
      return spec && spec.date && expected && sameParty_(o, r) &&
        spec.number === expected.number && spec.date === expected.date &&
        !(expected.contract && spec.contract && expected.contract !== spec.contract);
    });
    if (matches.length !== 1 || conflict) {
      review.push(r.id);
      continue;
    }
    const id = matches[0].id;
    totals.set(id, totals.get(id) + r.cents);
  }
  // По спорному поступлению не показываем ложный нулевой остаток.
  const blocked = new Set();
  for (const id of review) {
    if (manual.has(id)) continue;
    for (const o of orders) if (sameParty_(o, money.get(id))) blocked.add(o.id);
  }
  return { totals, review, blocked };
}

function PCO_orderBalance_(order, partition, model) {
  const deliveredStates = new Set([
    'Доставлено', 'Отправить документы', 'Выгружено в 1С',
    'Отправила в ЭДО', 'Подписан в ЭДО', 'Продано'
  ]);
  let delivered = 0, inTransit = 0;
  const issues = [];
  for (const doc of partition.active.concat(partition.excluded)) {
    if (doc.order !== order.id) continue;
    if (!sameParty_(order, doc)) issues.push(doc.number);
    else if (deliveredStates.has(doc.status)) delivered += doc.cents;
    else if (['Машина в пути', 'Выгружено в Маппу'].includes(doc.status)) inTransit += doc.cents;
    else if (!['Готовим отгрузку', 'Отказ'].includes(doc.status)) issues.push(doc.number);
  }
  const received = model.totals.get(order.id);
  return { received, delivered, inTransit, issues,
    available: issues.length || model.blocked.has(order.id) ? null : received - delivered - inTransit };
}

// Контроль повторов из UNI_financeAudit_. Спорную проводку не распределяем.
function settleInvoices_(reports) {
  const receipts = uniqueIndex_(reports.money), sales = uniqueIndex_(reports.sales);
  const used = new Map(), seen = new Set(), review = [];
  const entries = new Map(reports.sales.map(r => [r.id, []]));
  for (const source of ['advances', 'posts']) {
    for (const p of reports[source]) {
      const r = receipts.get(p.receipt), invoice = sales.get(p.invoice);
      const key = JSON.stringify([source, source === 'posts' ? p.day : null, p.receipt, p.invoice, p.cents]);
      if (seen.has(key)) throw Error('Возможный дубль проводки');
      seen.add(key);
      if (!r) {
        review.push({ reason: 'Нет поступления', entry: p });
        continue;
      }
      const total = (used.get(r.id) || 0) + p.cents;
      if (total > r.cents) throw Error('Распределено больше суммы поступления');
      used.set(r.id, total);
      if (!invoice || !sameParty_(r, invoice) || (p.org && PCO_norm_(p.org) !== PCO_norm_(r.org))) {
        review.push({ reason: !invoice ? 'Нет реализации' : 'Не совпадают стороны', entry: p });
        continue;
      }
      entries.get(p.invoice).push(p);
    }
  }

  const invoices = reports.sales.map(s => {
    let paid = 0, paidOn = null;
    for (const entry of entries.get(s.id).sort((a,b) => a.day.localeCompare(b.day))) {
      paid += entry.cents;
      if (paid >= s.cents && !paidOn) paidOn = entry.day;
    }
    const status = !paid ? 'Нет подтверждения' : paid < s.cents ? 'Частично'
      : paid === s.cents ? 'Оплачено' : 'Переплата';
    return { invoice: s.id, paid, paidOn, status, balance: s.cents - paid };
  });
  const sum = (rows, field) => rows.reduce((acc,r) => acc + r[field], 0);
  const unallocated = sum(reports.money, 'cents') - sum(invoices, 'paid');
  return { invoices, review, unallocated };
}

/**
 * Вход — одно письмо в формате Gmail и функция чтения вложения.
 * readRows(part) возвращает матрицу значений первого листа (без формул).
 * Список столбцов сокращён. Ссылки на документы представлены их номерами.
 */
function C1M_routes_() {
  return [
    { key: 'sales', headers: ['Дата', 'Реализация', 'Контрагент', 'Организация', 'Комментарий', 'Сумма'] },
    { key: 'money', headers: ['Дата', 'Номер', 'Плательщик', 'Организация', 'Договор', 'Назначение платежа', 'Сумма'] },
    { key: 'advances', headers: ['Дата', 'Организация', 'Субконто3 Дт', 'Субконто3 Кт', 'Сумма'] },
    { key: 'posts', headers: ['Дата', 'Документ', 'Субконто3 Кт', 'Сумма'] }
  ];
}

function C1M_norm_(x) {
  return String(x == null ? '' : x).replace(/№/g, 'номерстроки')
    .normalize('NFKC').toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]+/g, '');
}

function C1M_aliases_(header) {
  const aliases = {
    'Дата': ['Период', 'Поступление на расчетный счет.Дата'],
    'Реализация': ['Документ реализации', 'Реализация (акт, накладная, УПД).Номер'],
    'Номер': ['Поступление на расчетный счет.Номер'],
    'Документ': ['Регистратор'],
    'Субконто3 Дт': ['Субконто Дт 3'],
    'Субконто3 Кт': ['Субконто Кт 3'],
    'Сумма': ['Сумма документа']
  };
  return [header].concat(aliases[header] || []).map(C1M_norm_);
}

// Порядок столбцов может меняться. Одна колонка не может иметь два назначения.
function C1M_headerMap_(row, route) {
  const normalized = row.map(C1M_norm_), mapping = [];
  for (const header of route.headers) {
    const aliases = C1M_aliases_(header), hits = [];
    normalized.forEach((x, i) => { if (aliases.includes(x)) hits.push(i); });
    if (hits.length !== 1) return null;
    mapping.push(hits[0]);
  }
  return new Set(mapping).size === mapping.length ? mapping : null;
}

function C1M_parts_(part, out = []) {
  if (part.filename && /\.(xlsx|xls)$/i.test(part.filename) && part.body) {
    out.push({ name: part.filename, attachmentId: part.body.attachmentId || '', data: part.body.data });
  }
  for (const child of part.parts || []) C1M_parts_(child, out);
  return out;
}

function C1M_day_(value) {
  if (typeof value === 'number' && value >= 36526 && value <= 90000) {
    return new Date(Date.UTC(1899, 11, 30) + Math.floor(value) * 86400000).toISOString().slice(0, 10);
  }
  const raw = String(value).trim();
  const m = raw.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})(?:\s+(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?)?$/);
  const day = m ? [m[3], m[2].padStart(2,'0'), m[1].padStart(2,'0')].join('-') : raw;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(Date.parse(day)) ||
      new Date(day).toISOString().slice(0,10) !== day) throw Error('Некорректная дата');
  return day;
}

// На границе 1С переводим рубли в копейки. Дальше все расчёты целочисленные.
function C1M_cents_(value) {
  let s = String(value).trim().replace(/\u2212/g, '-')
    .replace(/(?:RUB|руб\.?|₽)$/i, '').replace(/[\s\u00a0\u202f]/g, '');
  if (/^\(.+\)$/.test(s)) s = '-' + s.slice(1, -1);
  if (/^-?\d{1,3}(?:\.\d{3})+,\d{1,2}$/.test(s)) s = s.replace(/\./g,'');
  if (!/^-?\d+(?:[.,]\d{1,2})?$/.test(s)) throw Error('Не распознана сумма');
  const cents = Math.round(Number(s.replace(',', '.')) * 100);
  if (!Number.isSafeInteger(cents)) throw Error('Слишком большая сумма');
  return cents;
}

function C1M_parse_(matrix) {
  const routes = C1M_routes_();
  let header;
  for (let i = 0; i < Math.min(matrix.length, 100); i++) {
    const hits = routes.map(route => ({ route, map: C1M_headerMap_(matrix[i], route), i }))
      .filter(h => h.map);
    if (hits.length > 1) throw Error('Неоднозначная шапка отчёта');
    if (hits.length) { header = hits[0]; break; }
  }
  if (!header) throw Error('Не распознан отчёт 1С');
  const { route, map, i } = header;
  const rows = [], totals = [];
  for (const values of matrix.slice(i + 1)) {
    const first = values.find(v => v != null && String(v).trim() !== '');
    if (first == null || C1M_headerMap_(values, route)) continue;
    const amount = values[map[map.length - 1]];
    if (/^(итого|всего)\s*[:.]?$/i.test(String(first).trim())) {
      totals.push(C1M_cents_(amount));
      continue;
    }
    const r = map.map(n => values[n] == null ? '' : String(values[n]).trim());
    const base = { day: C1M_day_(values[map[0]]), cents: C1M_cents_(amount) };
    if (base.cents <= 0) throw Error('Демо поддерживает только положительные проводки');
    const record = {
      sales:    { id: r[1], buyer: r[2], org: r[3], comment: r[4] },
      money:    { id: r[1], buyer: r[2], org: r[3], contract: r[4], purpose: r[5] },
      advances: { org: r[1], receipt: r[2], invoice: r[3] },
      posts:    { receipt: r[1], invoice: r[2] }
    }[route.key];
    // Постоплата без реализации остаётся в контроле и не закрывает чей-либо УПД.
    const required = record.id !== undefined ? [record.id, record.buyer, record.org]
      : route.key === 'advances' ? [record.org, record.receipt, record.invoice] : [record.receipt];
    if (required.some(v => !v)) throw Error('Нет обязательного реквизита 1С');
    rows.push(Object.assign(base, record));
  }
  if (!rows.length) throw Error('Пустой отчёт 1С');
  if (totals.length && (totals.length !== 1 || totals[0] !== rows.reduce((s,r) => s + r.cents,0))) {
    throw Error('Итог отчёта не совпадает с суммой строк');
  }
  return { key: route.key, rows: rows.sort((a,b) => a.day.localeCompare(b.day)) };
}

function C1M_historyGuard_(rows, oldRows) {
  if (!oldRows || !oldRows.length) return;
  if (oldRows.length >= 10 && rows.length < oldRows.length * 0.7) throw Error('Потеря строк истории');
  const start = oldRows.reduce((d,r) => d < r.day ? d : r.day, oldRows[0].day);
  if (Date.parse(rows[0].day) > Date.parse(start) + 86400000) throw Error('Пропало начало истории');
}

function C1M_prepare_(mail, expected, readRows, previous = {}) {
  if (!expected.sender || !expected.subject ||
      mail.from !== expected.sender || mail.subject !== expected.subject) {
    throw Error('Не совпадает отправитель или тема');
  }
  const parts = C1M_parts_(mail.payload);
  if (parts.length !== 4) throw Error('Нужно четыре вложения Excel');
  const result = {};
  for (const part of parts) {
    const report = C1M_parse_(readRows(part));
    if (result[report.key]) throw Error('Повтор отчёта 1С');
    C1M_historyGuard_(report.rows, previous[report.key]);
    result[report.key] = report.rows;
  }
  // Старый комплект не меняется. Новый возвращаем только после всех проверок.
  return result;
}

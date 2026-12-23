/**
 * Формирование HTML для Telegram без отправки. Возвращаем массив сообщений.
 * Ссылки на реальные документы намеренно убраны.
 */
function TGA_esc_(value) {
  return String(value==null?'':value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function TGA_addDays_(day,n) {
  return new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
}

function TGA_shortDate_(day) {
  return day.slice(8,10)+'.'+day.slice(5,7);
}

function TGA_fullDate_(day) {
  return TGA_shortDate_(day)+'.'+day.slice(0,4);
}

function TGA_visible_(html) {
  return html.replace(/<[^>]+>/g,'').replace(/&quot;/g,'"').replace(/&gt;/g,'>').replace(/&lt;/g,'<').replace(/&amp;/g,'&');
}

function TGA_problemRank_(text) {
  return /Отказ/i.test(text) ? 0
    : /Не\s*разобрано/i.test(text) ? 1
    : /404|не найден|доступ|удален/i.test(text) ? 2
    : /Убыт|себестоим|затрат/i.test(text) ? 3
    : /Нет |не определ|номер/i.test(text) ? 4 : 5;
}

function TGA_model_(rows, today) {
  const from = TGA_addDays_(C1M_day_(today), -8), to = TGA_addDays_(today, -2);
  const closed = new Set(['Допустимо', 'Устранена', 'Устранено', 'Решена', 'Решено']);
  const active = new Set(['Новая', 'В работе', 'Перепроверить', 'Не разобрано', 'Нужен комментарий']);
  const open = rows.filter(r => !r.archived && !closed.has(r.decision));
  uniqueIndex_(open);
  const groups = new Map();
  let count = 0;
  for (const row of open) {
    if (!active.has(row.decision) || !row.problems.length) throw Error('Проверить строку аномалий');
    const day = C1M_day_(row.day);
    if (day < from || day > to) continue;
    const name = [...new Set(row.problems)]
      .sort((a,b) => TGA_problemRank_(a) - TGA_problemRank_(b) || a.localeCompare(b, 'ru'))
      .join(' • ');
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(row);
    count++;
  }
  return { from, to, total: open.length, count, groups };
}

function TGA_render_(model, limit = 3800) {
  const header = [
    '<b>Разбор аномалий</b>',
    TGA_fullDate_(model.from) + ' — ' + TGA_fullDate_(model.to),
    'Открыто ' + model.total + ' · за период ' + model.count
  ].join('\n');
  const chunks = [];
  let text = header;
  const fits = s => TGA_visible_(s).length <= limit;
  if (!fits(header)) throw Error('Превышен лимит сообщения');
  const groups = [...model.groups].sort(([a],[b]) => TGA_problemRank_(a) - TGA_problemRank_(b));
  for (const [name, docs] of groups) {
    const title = '<b>' + TGA_esc_(name) + ' — ' + docs.length + '</b>';
    let first = true;
    for (const d of docs.slice().sort((a,b) => a.day.localeCompare(b.day))) {
      const row = TGA_shortDate_(d.day) + ' · ' + TGA_esc_(d.number);
      const next = text + (first ? '\n\n' + title : '') + '\n' + row;
      if (fits(next)) text = next;
      else {
        chunks.push(text);
        text = title + '\n' + row;
        if (!fits(text)) throw Error('Слишком длинная строка отчёта');
      }
      first = false;
    }
  }
  return [...chunks, text];
}

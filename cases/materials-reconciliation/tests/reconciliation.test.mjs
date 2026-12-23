import test from 'node:test';
import assert from 'node:assert/strict';
import { loadModules } from '../demo.mjs';

const api = loadModules();
const sample = () => api.sampleInput_();
const partition = d => api.UNI_partition_(key => d.pages[key ? 1 : 0], d.supplies);
const reports = (d, previous) => api.C1M_prepare_(
  d.mail, d.expected, part => d.sheets[part.attachmentId], previous
);

test('Сценарий README. Одна оплата, две реализации и машина в пути', () => {
  const result = api.exampleResults_();
  const { order, before, after, audit } = result;
  assert.equal(order.received, 48_000_000);
  assert.equal(order.delivered, 38_000_000);
  assert.equal(order.inTransit, 6_000_000);
  assert.equal(order.available, 4_000_000);
  assert.equal(before.unallocated, 28_000_000);
  assert.equal(after.unallocated, 10_000_000);
  assert.equal(before.invoices[0].status, 'Нет подтверждения');
  assert.equal(after.invoices[0].status, 'Оплачено');
  assert.equal(after.invoices[0].paidOn, '2026-09-14');
  assert.equal(audit.shipments[0].number, 'ОТ-301');
  assert.equal(audit.shipments[1].number, 'ОТ-302');
  assert.equal(audit.shipments.every(r => r.balance === 0), true);
  assert.equal(audit.difference, 0);
  assert.equal(audit.pending.length, 0);
});

test('Отказ и удалённый документ исключены из рабочих отгрузок', () => {
  const d = sample();
  d.pages[0].rows[0].deleted = true;
  const p = partition(d);
  assert.equal(p.active.length, 2);
  assert.equal(p.excluded[0].status, 'Отказ');
  assert.equal(p.inactive.length, 1);
});

test('Повтор ID, неполная выдача и изменение размера останавливают импорт', () => {
  const a = sample(), b = sample(), c = sample();
  a.pages[1].rows[0].id = a.pages[0].rows[0].id;
  delete b.pages[0].meta.nextHref;
  c.pages[1].meta.size++;
  assert.throws(() => partition(a), /повторный ID/);
  assert.throws(() => partition(b), /Неполная выдача/);
  assert.throws(() => partition(c), /изменился/);
});

test('Поставщик определяется по приёмке той же организации', () => {
  const d = sample();
  d.supplies.push({ ...d.supplies[0], organization: { id: 'another' } });
  assert.equal(partition(d).active[0].supplier, 'Демо-Бетон');
  d.supplies.push(d.supplies[0]);
  assert.equal(partition(d).active[0].supplier, '');
});

test('Неполное письмо, повтор отчёта, лишняя сумма и чужой отправитель', () => {
  const a = sample(), b = sample(), c = sample(), d = sample();
  const original = reports(a), snapshot = JSON.stringify(original);
  a.mail.payload.parts.pop();
  b.mail.payload.parts[1] = b.mail.payload.parts[0];
  c.sheets.sales[4][4] = '380 001,00';
  d.mail.from = 'unexpected@example.invalid';
  assert.throws(() => reports(a, original), /четыре/);
  assert.throws(() => reports(b, original), /Повтор отчёта/);
  assert.throws(() => reports(c, original), /Итог/);
  assert.throws(() => reports(d, original), /отправитель/);
  assert.equal(JSON.stringify(original), snapshot);
});

test('Сокращение периода отчёта требует проверки', () => {
  const d = sample(), previous = reports(d);
  previous.sales[0].day = '2025-01-01';
  assert.throws(() => reports(d, previous), /начало истории/);
  assert.throws(() => api.C1M_historyGuard_(previous.money, Array(10).fill(previous.money[0])), /Потеря строк/);
});

test('Денежные суммы и даты приводятся к единому виду', () => {
  assert.equal(api.C1M_cents_('1 234,09 ₽'), 123409);
  assert.equal(api.C1M_cents_('0,01'), 1);
  assert.throws(() => api.C1M_cents_('1,2.50'), /сумма/);
  assert.equal(api.C1M_day_(36526), '2000-01-01');
  assert.throws(() => api.C1M_day_('31.02.2026'), /дата/);
});

test('Отсутствующая реализация попадает в контроль, деньги не потеряны', () => {
  const d = sample();
  d.sheets.post[1][2] = '';
  const r = api.settleInvoices_(reports(d));
  assert.equal(r.review[0].reason, 'Нет реализации');
  assert.equal(r.invoices[0].paid, 0);
  assert.equal(r.unallocated, 28_000_000);
});

test('Одинаковые суммы у разных организаций не создают ложную связь', () => {
  const d = sample(), r = reports(d);
  r.sales[0].org = 'Другая компания';
  const links = api.reconcileDocuments_(partition(d), r.sales);
  assert.equal(links[0].shipment, null);
  assert.equal(api.settleInvoices_(r).review[0].reason, 'Не совпадают стороны');
});

test('Спорные связи и копейки видны отдельно от итоговой суммы', () => {
  const d = sample(), r = reports(d), p = partition(d);
  r.sales[0].cents++;
  const links = api.reconcileDocuments_(p, r.sales);
  assert.match(links[0].issues[0], /точную сумму/);
  const audit = api.UNI_financeAudit_(p, links, api.settleInvoices_(r));
  assert.equal(audit.pending[0].paid, 18_000_000);
  assert.equal(audit.difference, 0);
});

test('Два УПД на одну отгрузку требуют отдельного решения', () => {
  const d = sample(), r = reports(d);
  r.sales.push({ ...r.sales[0], id: 'УПД-73' });
  const links = api.reconcileDocuments_(partition(d), r.sales);
  assert.equal(links[0].shipment, null);
  assert.equal(links[2].shipment, null);
});

test('Ручная привязка учитывается один раз, остаток не назначается повторно', () => {
  const d = sample(), r = reports(d);
  const b = { receipt: 'ПЛ-52', order: d.order.id, cents: 10000, reason: 'Проверено' };
  const bind = rows => api.PCO_paymentModel_([d.order], r.money, rows);
  assert.equal(bind([b]).totals.get(d.order.id), b.cents);
  assert.equal(bind([b]).review.length, 1);
  assert.throws(() => bind([b, b]), /Повтор привязки/);
  assert.throws(() => bind([{ ...b, cents: 48_000_001 }]), /превышают/);
});

test('Конфликт спецификаций и незнакомый статус блокируют расчёт остатка', () => {
  const d = sample(), r = reports(d);
  const available = () => api.PCO_orderBalance_(d.order, partition(d),
    api.PCO_paymentModel_([d.order], r.money)).available;
  r.money[0].contract = 'Спецификация № 18 от 01.09.26';
  assert.equal(available(), null);
  r.money[0].contract = '';
  d.pages[1].rows[0].state.name = 'Уточнить';
  assert.equal(available(), null);
});

test('Частичное погашение и доплата. Дата закрытия по последней проводке', () => {
  const r = reports(sample());
  r.posts[0].cents = 9_000_000;
  const first = api.settleInvoices_(r).invoices[0];
  assert.equal(first.status, 'Частично');
  assert.equal(first.paidOn, null);
  r.posts.push({ ...r.posts[0], day: '2026-09-17' });
  assert.equal(api.settleInvoices_(r).invoices[0].paidOn, '2026-09-17');
});

test('Повтор зачёта, повтор постоплаты, превышение суммы платежа', () => {
  for (const key of ['posts', 'advances']) {
    const r = reports(sample());
    r[key].push({ ...r[key][0] });
    assert.throws(() => api.settleInvoices_(r), /дубль/);
  }
  const r = reports(sample());
  r.money[0].cents = 30_000_000;
  assert.throws(() => api.settleInvoices_(r), /больше суммы/);
});

test('Часть УПД погашена авансом, остаток — другим платежом', () => {
  const r = reports(sample());
  r.advances[0].cents = 12_000_000;
  r.money.push({ ...r.money[0], id: 'ПЛ-53', day: '2026-09-18', cents: 8_000_000 });
  r.posts.push({ day: '2026-09-18', receipt: 'ПЛ-53', invoice: 'УПД-72', cents: 8_000_000 });
  const invoice = api.settleInvoices_(r).invoices[1];
  assert.equal(invoice.paid, 20_000_000);
  assert.equal(invoice.paidOn, '2026-09-18');
  assert.equal(invoice.balance, 0);
});

test('Два заказа, одно поступление, распределение по двум ручным привязкам', () => {
  const data = sample();
  const orders = [data.order, { ...data.order, id: 'ЗК-42' }];
  const bindings = orders.map(o => ({
    order: o.id, receipt: 'ПЛ-52', cents: 24_000_000, reason: 'По соглашению'
  }));
  const model = api.PCO_paymentModel_(orders, reports(data).money, bindings);
  assert.equal(model.review.length, 0);
  assert.equal(model.totals.get('ЗК-41'), 24_000_000);
  assert.equal(model.totals.get('ЗК-42'), 24_000_000);
});

test('Номер спецификации и дата с названием месяца', () => {
  const parsed = api.PCO_spec_('Спецификация № 001/07 от 1 сентября 2026', false);
  assert.equal(parsed.number, '1/07');
  assert.equal(parsed.date, '2026-09-01');
  assert.equal(api.PCO_spec_('Спец. № 7 от 30.02.26', false).date, '');
});

test('Версия сохраняет старое решение и открывает чистую строку', () => {
  const p = partition(sample());
  const open = api.reviewShipments_(p, []).current;
  assert.equal(open.length, 1);
  open[0].decision = 'Допустимо';
  open[0].comment = 'Согласовано';
  assert.equal(api.reviewShipments_(p, [], open).current[0].comment, 'Согласовано');
  assert.equal(api.TGA_model_(open, '2026-09-20').total, 0);
  p.excluded[0].cents++;
  const next = api.reviewShipments_(p, [], open);
  assert.equal(next.archive[0].comment, 'Согласовано');
  assert.equal(next.current[0].comment, '');
  assert.equal(next.current[0].decision, 'Перепроверить');
});

test('Telegram. Неделя включительно, приоритет отказа, экранирование и разбиение', () => {
  const rows = ['11','12','18','19'].map(day => ({
    id: day, day: '2026-09-' + day, number: 'ОТ<&' + day, decision: 'Новая',
    problems: ['Нет поставщика', 'Отказ', 'Нет поставщика']
  }));
  const model = api.TGA_model_(rows, '2026-09-20');
  assert.equal(model.total, 4);
  assert.equal(model.count, 2);
  const text = api.TGA_render_(model).join('\n');
  assert.match(text, /Отказ • Нет поставщика — 2/);
  assert.match(text, /ОТ&lt;&amp;12/);
  const chunks = api.TGA_render_(model, 85);
  assert(chunks.length > 1);
  assert(chunks.every(s => api.TGA_visible_(s).length <= 85));
});

// Синтетический снимок. Юридические лица, номера, суммы и даты вымышлены.
// Для автономного запуска в Apps Script скопируйте шесть .gs и этот файл.
// Выберите runExample. Доступ к почте, таблицам и Telegram не требуется.

function sampleInput_() {
  const org = { id: 'demo-org', name: 'Демо-Снаб' };
  const buyer = { name: 'Демо-Карьер' };
  const order = { id: 'ЗК-41', org: org.name, buyer: buyer.name, spec: 'Спецификация № 17 от 01.09.2026' };
  function shipment(number, day, status, rub, cost) {
    return {
      id: 'demo-' + number, name: 'ОТ-' + number, moment: '2026-09-' + day + ' 10:00:00',
      state: { name: status }, organization: org, agent: buyer, customerOrder: { id: order.id },
      sum: rub * 100, cost: cost * 100, carrier: { name: 'Демо-Транс' },
      attributes: [{ name: 'Приёмка', value: 'ПР-' + number }]
    };
  }
  const pages = [
    { meta: { size: 4, nextHref: 'second' }, rows: [
      shipment('301', '09', 'Доставлено', 180000, 162000),
      shipment('302', '16', 'Подписан в ЭДО', 200000, 178000)
    ] },
    { meta: { size: 4 }, rows: [
      shipment('303', '18', 'Машина в пути', 60000, 54000),
      // Отказ не влияет на отгрузки. У этой записи намеренно нет приёмки.
      shipment('401', '17', 'Отказ', 10000, 9000)
    ] }
  ];
  const supplies = ['301', '302', '303'].map(n => ({
    name: 'ПР-' + n, organization: org, agent: { name: 'Демо-Бетон' }
  }));

  // Матрицы после чтения Excel. Служебные строки и разный порядок полей допустимы.
  const sheets = {
    sales: [
      ['Демонстрационные реализации'],
      ['Дата', 'Реализация', 'Контрагент', 'Организация', 'Сумма', 'Комментарий'],
      ['09.09.2026', 'УПД-71', 'ООО «Демо-Карьер»', org.name, '180 000,00', 'Отгрузка ОТ-301'],
      ['16.09.2026', 'УПД-72', buyer.name, org.name, 200000, 'Отгрузка ОТ-302'],
      ['Итого', '', '', '', '380 000,00']
    ],
    bank: [
      ['Дата', 'Номер', 'Плательщик', 'Организация', 'Договор', 'Назначение платежа', 'Сумма'],
      ['14.09.2026', 'ПЛ-52', buyer.name, org.name, '', 'Оплата по спецификации № 17 от 01.09.26', 480000]
    ],
    advance: [
      ['Период', 'Организация', 'Субконто3 Дт', 'Субконто3 Кт', 'Сумма'],
      ['16.09.2026', org.name, 'ПЛ-52', 'УПД-72', 200000]
    ],
    post: [
      ['Период', 'Документ', 'Субконто3 Кт', 'Сумма'],
      ['14.09.2026', 'ПЛ-52', 'УПД-71', 180000]
    ]
  };
  const expected = { sender: 'reports@example.invalid', subject: 'Демонстрация отчётов' };
  const mail = {
    from: expected.sender, subject: expected.subject,
    payload: { parts: Object.keys(sheets).map(id => ({
      filename: id + '.xlsx', body: { attachmentId: id }
    })) }
  };
  return { order, pages, supplies, mail, expected, sheets };
}

function exampleResults_() {
  const data = sampleInput_();
  const partition = UNI_partition_(cursor => data.pages[cursor === '' ? 0 : 1], data.supplies);
  const reports = C1M_prepare_(data.mail, data.expected, part => data.sheets[part.attachmentId]);
  const links = reconcileDocuments_(partition, reports.sales);
  const orders = PCO_paymentModel_([data.order], reports.money);
  const order = PCO_orderBalance_(data.order, partition, orders);
  // Историческое состояние рассчитываем после проверки полного комплекта.
  // Снимаем одну проводку в памяти. Входное письмо по-прежнему содержит четыре отчёта.
  const before = settleInvoices_({ ...reports, posts: [] });
  const after = settleInvoices_(reports);
  const audit = UNI_financeAudit_(partition, links, after);
  const review = reviewShipments_(partition, links);
  const telegram = TGA_render_(TGA_model_(review.current, '2026-09-20'));
  return { order, links, before, after, audit, telegram };
}

function runExample() {
  const result = exampleResults_();
  const rub = cents => cents == null ? 'Проверить' : (cents / 100).toLocaleString('ru-RU') + ' ₽';
  const lines = [
    'Заказ ЗК-41 · Поступило ' + rub(result.order.received),
    'Доставлено ' + rub(result.order.delivered) + ' · В пути ' + rub(result.order.inTransit),
    'Доступно к отгрузке ' + rub(result.order.available)
  ];
  for (const link of result.links) {
    const first = result.before.invoices.find(r => r.invoice === link.invoice);
    const last = result.after.invoices.find(r => r.invoice === link.invoice);
    const shipment = result.audit.shipments.find(r => r.invoice === link.invoice);
    lines.push((shipment ? shipment.number : 'Проверить связь') + ' → ' +
      link.invoice + ' · ' + first.status + ' → ' + last.status + ' · ' + rub(last.paid));
  }
  lines.push('Без распределения по УПД ' + rub(result.after.unallocated));
  lines.push('', 'Предпросмотр Telegram', ...result.telegram);
  console.log(lines.join('\n'));
  return result;
}

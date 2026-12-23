/**
 * Одна актуальная строка на документ. Прежнее решение относится только
 * к версии, которую действительно проверили. Входные массивы не изменяем.
 */
function reviewShipments_(partition, links, previous = [], threshold = 0.15) {
  const prior = uniqueIndex_(previous), archive = [], current = [];
  const linked = new Map(links.filter(l => l.shipment).map(l => [l.shipment, l]));
  const docs = partition.active.concat(partition.excluded);
  uniqueIndex_(docs);

  for (const d of docs) {
    const issues = [];
    if (/^(отказ|не разобрано|проблема|не распределено)$/i.test(d.status)) issues.push(d.status);
    if (!d.supplier) issues.push('Нет поставщика');
    if (!d.carrier) issues.push('Нет перевозчика');
    if (d.warning) issues.push(d.warning);
    if (/\.$/.test(d.number)) issues.push('Номер заканчивается точкой');
    let margin = null;
    if (!Number.isSafeInteger(d.cost) || d.cost <= 0) issues.push('Проверить себестоимость');
    else if (d.cents > 0) {
      margin = (d.cents - d.cost) / d.cents;
      if (margin < 0) issues.push('Убыток');
      if (margin >= threshold) issues.push('Сверхприбыль');
    }
    const match = linked.get(d.id);
    if (match) issues.push(...match.issues);
    const old = prior.get(d.id);
    prior.delete(d.id);
    const problems = [...new Set(issues)];
    // Только значимые поля. Обновление времени загрузки решение не меняет.
    const version = JSON.stringify([d.number, d.day, d.org, d.buyer, d.order, d.status,
      d.cents, d.cost, d.supplier, d.carrier, match && match.invoice, problems]);
    const changed = old && old.version !== version;
    if (changed) archive.push({ ...old, archived: true });
    if (!problems.length) continue;
    const keep = old && !changed;
    current.push({
      id: d.id, number: d.number, day: d.day, version, problems, margin,
      decision: keep ? old.decision : changed ? 'Перепроверить' : 'Новая',
      comment: keep ? old.comment : ''
    });
  }
  for (const old of prior.values()) archive.push({ ...old, archived: true });
  current.sort((a,b) => a.day.localeCompare(b.day) || a.number.localeCompare(b.number));
  return { current, archive };
}

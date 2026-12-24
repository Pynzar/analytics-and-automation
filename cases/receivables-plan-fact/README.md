<a name="top"></a>

# <picture><img src="assets/cover.svg" alt="План поступлений. Контроль оплат и дебиторской задолженности по покупателям." width="100%"></picture>

<a name="sheets-demo"></a>

<p align="center">
  <a href="https://docs.google.com/spreadsheets/d/12ZRKkKtolfB0BEn0fHVjx1Mt_C4CGkJmA0o4qTTUUmA/edit#gid=812345"><strong>Сверка за неделю</strong></a> &nbsp;·&nbsp;
  <a href="https://docs.google.com/spreadsheets/d/12ZRKkKtolfB0BEn0fHVjx1Mt_C4CGkJmA0o4qTTUUmA/edit#gid=1033356124"><strong>План и факт по покупателям</strong></a><br>
  <em>Демотаблица с вымышленными данными</em>
</p>

<a name="before"></a>

<p align="justify"><strong>Задача.</strong> Общий план поступлений мог быть выполнен, даже если несколько покупателей заплатили меньше ожидаемого. Сотрудникам нужно было видеть, с кем связаться и какую сумму уточнить.</p>

<p align="justify"><strong>Что я сделал.</strong> Объединил платёжный календарь и два отчёта из 1С в Google Таблицах. Настроил сверку по покупателю и дате. Если деньги поступают частями, отчёт сам суммирует платежи и пересчитывает отклонение за день, неделю и месяц.</p>

<p align="justify"><strong>Результат.</strong> В одной строке сотрудник видит недостающую сумму, остаток долга, ответственный отдел и последний комментарий. Можно сразу обсудить срок следующего платежа без ручной сверки нескольких выгрузок.</p>

<a name="system"></a>

## Архитектура отчётности

<picture><img src="assets/architecture.svg" alt="Два отчёта из 1С, план поступлений и комментарии сотрудников объединены в Google Таблицах. Сверка по покупателю и дате показывает частичные оплаты, внеплановые поступления и остатки долга." width="100%"></picture>

<a name="role"></a>

## Моя роль и зона ответственности

- **Спроектировал отчёт и проверил его на рабочих данных.** Определил, как сопоставлять план с фактическими поступлениями и к какой рабочей неделе относить каждую оплату.
- **Разделил контроль платежей и задолженности.** Рядом с отклонением от плана вывел остатки по бухгалтерскому и управленческому учёту на начало каждой недели.
- **Настроил контроль актуальности.** Вывел отдельные даты обновления поступлений и долгов, чтобы сотрудники замечали, когда одна из выгрузок устарела.

<a name="control"></a>

<details>
<summary><strong>Пример · Почему при перевыполнении плана нужно связаться с покупателем?</strong></summary>

<picture><img src="assets/week.svg" alt="План выполнен на 104,2 процента. От «Маяка» пришло на 250 000 рублей меньше плана, а «Кедр» перечислил 300 000 рублей вне плана." width="100%"></picture>

<p align="justify">Ответственному за «Маяк» нужно уточнить, когда поступят оставшиеся <strong>250 000 ₽ по плану недели</strong>. Чтобы определить, есть ли просрочка, нужно сверить срок оплаты с договором.</p>

[Проверить два платежа](https://docs.google.com/spreadsheets/d/12ZRKkKtolfB0BEn0fHVjx1Mt_C4CGkJmA0o4qTTUUmA/edit#gid=395217750&range=A14:B21) · [Открыть сверку по покупателям](https://docs.google.com/spreadsheets/d/12ZRKkKtolfB0BEn0fHVjx1Mt_C4CGkJmA0o4qTTUUmA/edit#gid=812345&range=A7:F12) · [Сравнить остатки долга](https://docs.google.com/spreadsheets/d/12ZRKkKtolfB0BEn0fHVjx1Mt_C4CGkJmA0o4qTTUUmA/edit#gid=812345&range=A15:F16)

</details>

<a name="reliability"></a>

## Автоматизация загрузки в демоверсии

<p align="justify">Для демоверсии я разработал сценарий импорта двух отчётов 1С из одного письма. Он проверяет оба файла до записи в таблицу. Если в одном из них ошибка, в отчёте сохраняются предыдущие данные по поступлениям и долгам.</p>

<details>
<summary><strong>Какие ошибки останавливают загрузку</strong></summary>

- В письме нет одного из отчётов или изменились заголовки столбцов.
- Покупатель отсутствует в плане, дата выходит за границы календаря или сумма записана в неверном формате.
- В отчёте о долгах пропущен покупатель или дважды указан его остаток на одну дату.

После проверки скрипт передаёт оба набора данных в Google Таблицы одним запросом.

</details>

<a name="tools"></a>

## Инструменты и технологии

| Инструмент | Для чего использовал |
| --- | --- |
| **1С** | Отчёты «Анализ ДДС» и «Долги покупателей» |
| **Google Таблицы** | Платёжный календарь, план-фактный анализ и контроль задолженности |
| **Google Apps Script, Gmail, Google Sheets API** | Получение вложений, проверка и загрузка данных в демоверсии |

---

<p align="center"><a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/transport-economics"><img src="../../assets/navigation/prev-transport-economics.svg" width="230" alt="Экономика перевозок"></a> &nbsp; <a href="https://github.com/Pynzar/analytics-and-automation#projects"><img src="../../assets/navigation/all-projects.svg" width="155" alt="Все проекты"></a> &nbsp; <a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/fleet-availability"><img src="../../assets/navigation/next-fleet-availability.svg" width="182" alt="КТГ автопарка"></a></p>

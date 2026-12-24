<a name="top"></a>

# <picture><img src="assets/economics-cover.svg" alt="Экономика перевозок. План и факт по автоколоннам." width="100%"></picture>

<a name="sheets-demo"></a>

<p align="center">
  <a href="https://docs.google.com/spreadsheets/d/1P-syS4nU9ZVXoYng4pODbniGJaulccnxTU7X4Z0a3nY/edit#gid=1455169823"><strong>Сводка за неделю</strong></a> &nbsp;·&nbsp;
  <a href="https://docs.google.com/spreadsheets/d/1P-syS4nU9ZVXoYng4pODbniGJaulccnxTU7X4Z0a3nY/edit#gid=4689410"><strong>План и факт по автоколоннам</strong></a> &nbsp;·&nbsp;
  <a href="https://docs.google.com/spreadsheets/d/1P-syS4nU9ZVXoYng4pODbniGJaulccnxTU7X4Z0a3nY/edit#gid=1960456448"><strong>Динамика по неделям</strong></a><br>
  <em>Демотаблица с вымышленными данными за 58 недель</em>
</p>

<a name="before"></a>

<p align="justify"><strong>Задача.</strong> Каждую неделю сотрудники вручную собирали отчёт по перевозкам в Excel. При переносе данных между файлами они иногда перезаписывали формулы. Если итог расходился с планом, сначала приходилось проверять сам расчёт и только потом разбирать работу автоколонны.</p>

<p align="justify"><strong>Решение.</strong> В рамках <a href="../fleet-accounting/"><strong>автоматизации отчётности автопарка</strong></a> я разработал и внедрил единый отчёт в Google Таблицах. Связал выручку, пробег и затраты по каждой машине с недельными планами автоколонн. Для логистов, механиков и топливного отдела настроил отдельные рабочие листы.</p>

<p align="justify"><strong>Результат.</strong> Сотрудникам больше не приходилось собирать новый файл каждую неделю. Для пересчёта отчёта достаточно <strong>изменить одну дату в сводке</strong>. Руководитель мог увидеть, за счёт каких автоколонн парк выполнил план, и проверить отклонение по конкретному тягачу.</p>

<a name="role"></a>

## Моя роль

<p align="justify">Самостоятельно изучил, как отделы готовили отчёты в Excel, определил единые правила расчёта показателей и спроектировал витрину по технике. Отделил ввод данных от формул сводки. Логисты могли уточнить пробег и добавить пояснение к рейсу, а исходное значение сохранялось для проверки.</p>

<a name="tools"></a>

## Инструменты

`Excel` `Google Таблицы` `QUERY` `ARRAYFORMULA` `LET` `MAP` `LAMBDA` `XLOOKUP` `SPARKLINE`

<a name="system"></a>

## Архитектура отчётности

<picture><img src="assets/architecture.svg" alt="Данные по технике, недельные планы и уточнения логистов связаны в Google Таблицах. Из витрины формируются сводка, план-факт и отчёты для подразделений." width="100%"></picture>

<a name="control"></a>

## Контроль выполнения плана

<p align="justify">В демопримере за 22–28 июня 2026 года парк выполнил план по выручке на <strong>102,2%</strong>. Выручка превысила план на 121 699 ₽. Разбивка по автоколоннам показывает, что «Восток» и «Центр» вместе недобрали <strong>468 072 ₽</strong>.</p>

<picture><img src="assets/revenue-week.svg" alt="План на неделю — 5 445 250 ₽, выручка — 5 566 949 ₽. Север и Запад перекрыли отставание Востока и Центра." width="100%"></picture>

<p align="justify"><strong>Автоколонна «Восток».</strong> На линию вышли все пять запланированных машин, но они прошли 8 460 км вместо 10 450 км. Выручка на километр после вычета платежей по системе «Платон», расходов на платные дороги и штрафов составила <strong>135,54 ₽ при плане 143 ₽</strong>. У руководителя было два направления для проверки — пробег и ставки по рейсам.</p>

<p align="justify"><strong>Тягач Т108 SITRAK.</strong> За неделю машина прошла 1 570 км и принесла 199 390 ₽ выручки. После тех же вычетов получилось <strong>117,08 ₽/км</strong>. Показатель оказался ниже порога 140 ₽/км, и тягач автоматически попал в список для проверки. В комментарии логист отметил обратный рейс по сниженной ставке.</p>

[Проверить выручку и пробег Т108](https://docs.google.com/spreadsheets/d/1P-syS4nU9ZVXoYng4pODbniGJaulccnxTU7X4Z0a3nY/edit#gid=1783313569&range=B649:O649) · [Посмотреть расчёт и комментарий логиста](https://docs.google.com/spreadsheets/d/1P-syS4nU9ZVXoYng4pODbniGJaulccnxTU7X4Z0a3nY/edit#gid=1783313569&range=AC649:AK649) · [Сравнить две недели](https://docs.google.com/spreadsheets/d/1P-syS4nU9ZVXoYng4pODbniGJaulccnxTU7X4Z0a3nY/edit#gid=1960456448&range=A33:I34)

<details>
<summary>Предыдущая неделя · 15–21 июня 2026 года</summary>

<p align="justify">Неделей ранее парк выполнил план на <strong>87,9%</strong>. К следующей неделе показатель «Запада» вырос с 64,9% до 109,7%. «Восток» и «Центр» оба раза остались ниже плана.</p>

<picture><img src="assets/revenue-previous.svg" alt="Выручка за 15–21 июня составила 4 830 545 ₽. Отставание от плана — 661 935 ₽. Только Север перевыполнил план." width="100%"></picture>

</details>

<a name="reliability"></a>

## Обновление отчётности

<p align="justify">Одна строка витрины отражает работу тягача с прицепом за неделю. По дате окончания недели формулы выбирают нужные записи, группируют их по автоколоннам и сопоставляют с планом. Таблица хранит больше года истории, поэтому для сравнения недель не приходится искать архивные файлы.</p>

<p align="justify">Чтобы повторить разбор, создайте копию демотаблицы и выберите <strong>28.06.2026</strong> в ячейке B2 на листе «Сводка за неделю». Сводка, план-факт и списки машин для проверки пересчитаются за 22–28 июня.</p>

<a name="impact"></a>

## Что изменилось для сотрудников

<p align="justify"><strong>Логисты</strong> получали готовые списки тягачей с низкой выручкой на километр или малой долей полезного пробега. Для разбора рейса рядом с показателями были видны уточнения по пробегу, простоям и ремонту.</p>

<p align="justify"><strong>Механики</strong> видели расходы на ремонт и шины отдельно по тягачу и прицепу. <strong>Топливный отдел</strong> мог сравнить расход на 100 км у одной машины за несколько недель и определить, когда он начал расти.</p>

<p align="justify"><strong>Руководители автоколонн</strong> могли разобрать отклонение на совещании, не запрашивая у каждого отдела отдельную выгрузку.</p>

[Выручка до 140 ₽/км](https://docs.google.com/spreadsheets/d/1P-syS4nU9ZVXoYng4pODbniGJaulccnxTU7X4Z0a3nY/edit#gid=610653588) · [Полезный пробег до 47%](https://docs.google.com/spreadsheets/d/1P-syS4nU9ZVXoYng4pODbniGJaulccnxTU7X4Z0a3nY/edit#gid=1637689133) · [Ремонт и шины](https://docs.google.com/spreadsheets/d/1P-syS4nU9ZVXoYng4pODbniGJaulccnxTU7X4Z0a3nY/edit#gid=79146175) · [Расход топлива](https://docs.google.com/spreadsheets/d/1P-syS4nU9ZVXoYng4pODbniGJaulccnxTU7X4Z0a3nY/edit#gid=777976875)

---

<p align="center"><a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/service-finance"><img src="../../assets/navigation/prev-service-finance.svg" width="238" alt="Экономика автосервиса"></a> &nbsp; <a href="https://github.com/Pynzar/analytics-and-automation#projects"><img src="../../assets/navigation/all-projects.svg" width="155" alt="Все проекты"></a> &nbsp; <a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/receivables-plan-fact"><img src="../../assets/navigation/next-receivables-plan-fact.svg" width="196" alt="План поступлений"></a></p>

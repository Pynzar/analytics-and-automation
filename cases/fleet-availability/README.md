<a name="top"></a>

# <picture><img src="assets/cover.svg" alt="КТГ автопарка. Контроль работы тягачей по статусам и пробегу." width="100%"></picture>

<p align="center">
  <a href="https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510500"><strong>КТГ по автоколоннам</strong></a> &nbsp;·&nbsp;
  <a href="https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510501"><strong>Лист механика</strong></a> &nbsp;·&nbsp;
  <a href="https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510506"><strong>Сводка для Telegram</strong></a><br>
  <em>Демо за август 2026 года на вымышленных данных, без подключения к рабочему реестру.</em>
</p>

<p align="justify"><strong>По отметкам механика в работе все шесть тягачей. Почему КТГ автоколонны всего 83%?</strong> В примере за 1 августа пять машин достигли порога в 400 км. Шестая прошла 330 км. По комментарию механика видно, что тягач выполнил короткий рейс.</p>

**Инструменты** &nbsp; `1С` `Google Таблицы` `Google Apps Script` `Google Диск` `Telegram`

## Задача и моя роль

<p align="justify">Руководителям автоколонн нужно было ежедневно видеть, какие тягачи вышли на линию, почему часть машин простаивает и когда они вернутся в работу. Для этого я разработал отчёт по коэффициенту технической готовности (КТГ) в рамках <a href="../fleet-accounting/#system"><strong>системы автоматизации отчётности автопарка</strong></a>.</p>

<p align="justify">Я разработал форму для механиков, собрал справочник из <strong>13 статусов</strong> и перевёл внутреннюю методику расчёта КТГ в формулы. Настроил сверку отметок с фактическим пробегом <strong>по VIN и дате</strong>. Таблица суммировала все записи пробега за день по каждому тягачу и отдельно показывала, где механики пропустили статус.</p>

## Архитектура отчётности

<p align="justify">В начале каждого месяца Google Apps Script создавал на Google Диске папку и отдельный файл КТГ с датами на весь месяц. Состав автоколонн и пробеги поступали автоматически из общего реестра «Техника по дням». Механик выбирал статус тягача и при необходимости добавлял причину простоя и плановую дату выхода.</p>

<picture><img src="assets/architecture.svg" alt="В начале месяца Google Apps Script создаёт на Google Диске файл КТГ. Реестр «Техника по дням» передаёт состав парка и пробег. Механик указывает статус. Таблица рассчитывает КТГ и формирует сводки по автоколоннам." width="100%"></picture>

## Анализ расхождений между статусом и фактическим пробегом

<p align="justify"><strong>Т-02 · Короткий рейс.</strong> В реестре за 1 августа по одному VIN две записи — 245 и 85 км. Суммарно тягач прошёл <strong>330 км</strong>. Механик подтвердил, что машина работала. Чтобы разобраться в причине низкого пробега, руководитель мог сверить километраж с планом маршрута.</p>

<p align="justify"><strong>Т-10 · Сход с линии.</strong> После <strong>122 км</strong> тягачу потребовалась замена ремня. Механик запланировал выход на 2 августа. Руководитель мог проверить, вернулась ли машина в срок. На следующий день в таблице уже стоял статус «В работе», а в реестре появился пробег <strong>335 км</strong>.</p>

<picture><img src="assets/day.svg" alt="Демо за 1 августа. Из 12 тягачей в расчёт входят 10, из них 8 достигли порога 400 км. Итоговый КТГ равен 80 процентам." width="100%"></picture>

[Сверить пробег Т-02](https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510502&range=A3:E15) · [Прочитать комментарии механика](https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510501&range=B6:H17) · [Проверить выход Т-10 2 августа](https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510501&range=J15:P15)

## Как считается КТГ

<p align="justify">По внутренней методике компании КТГ за день — доля тягачей, которые достигли порога пробега, среди машин с учитываемыми статусами. В демо порог составляет <strong>400 км</strong>. Из 12 тягачей 1 августа в расчёт вошли 10. Два исключили по статусу — один в длительном ремонте после ДТП, второй выставлен на продажу.</p>

<p align="justify">В первой автоколонне порога достигли <strong>5 из 6</strong> тягачей (83%), во второй — <strong>3 из 4</strong> (75%). Итог по парку я рассчитывал по количеству машин в обеих колоннах. Получилось <strong>8 из 10, или 80%</strong>. При простом усреднении процентов меньшая колонна получила бы такой же вес, как большая.</p>

[Открыть справочник статусов](https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510503) · [Проверить пропуски](https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510505)

## Что изменилось для сотрудников

<p align="justify"><strong>Механики</strong> работали с готовым списком тягачей. Им больше не приходилось искать машину в другой выгрузке, переносить километраж и вручную пересчитывать итог по колонне.</p>

<p align="justify"><strong>Руководители автоколонн</strong> могли перейти от дневного КТГ к конкретным машинам и понять, у кого уточнить маршрут, по какой машине проверить срок ремонта и где запросить недостающую отметку. Для ежедневной сводки в Telegram таблица группировала тягачи по причинам простоя и подставляла комментарии и даты выхода.</p>

---

<p align="center"><a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/receivables-plan-fact"><img src="../../assets/navigation/prev-receivables-plan-fact.svg" width="196" alt="План поступлений"></a> &nbsp; <a href="https://github.com/Pynzar/analytics-and-automation#projects"><img src="../../assets/navigation/all-projects.svg" width="155" alt="Все проекты"></a> &nbsp; <a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/counterparty-settlements"><img src="../../assets/navigation/next-counterparty-settlements.svg" width="194" alt="Взаиморасчёты"></a></p>

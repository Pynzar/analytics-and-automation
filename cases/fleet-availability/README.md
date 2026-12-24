<a name="top"></a>

# <picture><img src="assets/cover.svg" alt="КТГ автопарка. Контроль работы тягачей по статусам и пробегу." width="100%"></picture>

<p align="center">
  <a href="https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510500"><strong>КТГ по автоколоннам</strong></a> &nbsp;·&nbsp;
  <a href="https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510501"><strong>Лист механика</strong></a> &nbsp;·&nbsp;
  <a href="https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510506"><strong>Сводка для Telegram</strong></a><br>
  <em>Демо за август 2026 года на вымышленных данных, без подключения к рабочему реестру.</em>
</p>

<p align="justify"><strong>Задача.</strong> Руководителям автоколонн нужно было ежедневно видеть, какие тягачи вышли на линию, почему остальные простаивают и когда вернутся в работу. По одному пробегу было трудно отличить короткий рейс от поломки в пути.</p>

<p align="justify"><strong>Решение.</strong> В рамках <a href="../fleet-accounting/#system"><strong>автоматизации отчётности автопарка</strong></a> я связал отметки механиков с фактическим пробегом каждого тягача. Настроил автоматический расчёт коэффициента технической готовности (КТГ) по внутренней методике компании.</p>

<p align="justify"><strong>Результат.</strong> Механикам больше не приходилось переносить пробег вручную. Руководитель мог перейти от дневного КТГ к конкретному тягачу, проверить причину простоя и уточнить срок выхода на линию.</p>

<a name="system"></a>

## Архитектура отчётности

<picture><img src="assets/architecture.svg" alt="В начале месяца Google Apps Script создаёт на Google Диске файл КТГ. Реестр «Техника по дням» передаёт состав парка и пробег. Механик указывает статус. Таблица рассчитывает КТГ и формирует сводки по автоколоннам." width="100%"></picture>

<a name="role"></a>

## Моя роль и зона ответственности

- **Форма для механиков.** Собрал справочник из 13 статусов. Для каждой машины предусмотрел поля для комментария и плановой даты выхода на линию.
- **Сверка данных.** По VIN и дате суммировал все записи пробега за сутки, сопоставлял итог с отметкой механика и отдельно выводил машины без статуса.
- **Расчёт КТГ.** По статусу определял, какие тягачи включать в расчёт. Для каждой автоколонны и парка в целом рассчитывал долю этих машин, достигших дневного порога пробега.
- **Автоматизация.** Настроил создание ежемесячных файлов с календарём и автоматическую загрузку состава автоколонн и пробегов из реестра «Техника по дням».

[Открыть справочник статусов](https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510503) · [Проверить пропуски](https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510505)

<details>
<summary><strong>Пример · Как отличить короткий рейс от схода с линии</strong></summary>

<p align="justify"><strong>Т-02 · Короткий рейс.</strong> В реестре за 1 августа по одному VIN две записи — 245 и 85 км. Суммарно тягач прошёл <strong>330 км</strong>. Механик подтвердил, что машина работала. Чтобы разобраться в причине низкого пробега, руководитель мог сверить километраж с планом маршрута.</p>

<p align="justify"><strong>Т-10 · Сход с линии.</strong> После <strong>122 км</strong> тягачу потребовалась замена ремня. Механик запланировал выход на 2 августа. Руководитель мог проверить, вернулась ли машина в срок. На следующий день в таблице уже стоял статус «В работе», а в реестре появился пробег <strong>335 км</strong>.</p>

[Сверить пробег Т-02](https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510502&range=A3:E15) · [Прочитать комментарии механика](https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510501&range=B6:H17) · [Проверить выход Т-10 2 августа](https://docs.google.com/spreadsheets/d/1kjo0FiTDzDslfxG00cRBkjZsYzgfUC1BcpFiPvAenUQ/edit#gid=510501&range=J15:P15)

</details>

<details>
<summary><strong>Расчёт КТГ · Почему нельзя просто усреднить проценты автоколонн?</strong></summary>

<p align="justify">В демоверсии за 1 августа в расчёт вошли 10 из 12 тягачей. Один находился в длительном ремонте после ДТП, второй выставили на продажу. По внутренней методике обе машины исключили из расчёта.</p>

<picture><img src="assets/day.svg" alt="Демо за 1 августа. Из 12 тягачей в расчёт входят 10, из них 8 достигли порога 400 км. Итоговый КТГ равен 80 процентам." width="100%"></picture>

<p align="justify">В первой автоколонне порога достигли <strong>5 из 6</strong> тягачей (83%), во второй — <strong>3 из 4</strong> (75%). Итог по парку я рассчитывал по количеству машин в обеих колоннах. Получилось <strong>8 из 10, или 80%</strong>. При простом усреднении процентов меньшая колонна получила бы такой же вес, как большая.</p>

</details>

<a name="tools"></a>

## Инструменты и технологии

| Направление | Инструменты и методы |
| --- | --- |
| Источники данных | 1С · Единый реестр «Техника по дням» |
| Расчёт и контроль | Google Таблицы · Сверка по VIN и дате · Контроль пропусков |
| Подготовка рабочих файлов | Google Apps Script · Google Диск |
| Сводка для руководства | Telegram · Группировка по причинам простоя |

<a name="impact"></a>

## Что изменилось для сотрудников

| Кто работал с отчётом | Что изменилось |
| --- | --- |
| Механики | В готовом списке своей автоколонны выбирали статус тягача и при необходимости указывали причину простоя и дату выхода. |
| Руководители автоколонн | Видели, у кого уточнить маршрут, по какой машине проверить срок ремонта и где запросить недостающую отметку. |
| Руководство | Для ежедневной сводки в Telegram таблица группировала машины по причинам простоя и добавляла комментарии механиков и даты выхода. |

---

<p align="center"><a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/receivables-plan-fact"><img src="../../assets/navigation/prev-receivables-plan-fact.svg" width="196" alt="План поступлений"></a> &nbsp; <a href="https://github.com/Pynzar/analytics-and-automation#projects"><img src="../../assets/navigation/all-projects.svg" width="155" alt="Все проекты"></a> &nbsp; <a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/counterparty-settlements"><img src="../../assets/navigation/next-counterparty-settlements.svg" width="194" alt="Взаиморасчёты"></a></p>

<a name="top"></a>

# <picture><img src="assets/cover.svg" alt="Отчётность автопарка. Автоматические отчёты для руководства." width="100%"></picture>

<p align="justify"><strong>Задача.</strong> Каждый отдел самостоятельно выгружал данные из 1С, вёл собственные таблицы и отправлял руководству скриншоты в Telegram. Различия в формулах, ошибки при переносе данных и отсутствие синхронизации с первоисточниками приводили к расхождениям в показателях. На проверку и исправление отчётности уходило дополнительное время.</p>

<p align="justify"><strong>Решение.</strong> Создал единую систему управленческой отчётности, объединив данные <strong>четырёх отделов</strong> в общем реестре. Автоматизировал сбор, обработку и обновление данных, расчёт финансовых показателей и подготовку <strong>девяти отчётов</strong>.</p>

<p align="justify"><strong>Результат.</strong> Отделы перестали повторно выгружать одни и те же данные из 1С. Сотрудники проверяли отклонения и добавляли комментарии, а руководитель автоматически получал итоги дня.</p>

## Моя роль

<p align="justify">Самостоятельно спроектировал архитектуру системы, определил источники данных и методологию расчётов, разработал отчёты в 1С и внедрил автоматизацию. Для разработки и отладки скриптов использовал ИИ-агента.</p>

<a name="tools"></a>

## Инструменты

`1С` `Excel` `Gmail` `Google Таблицы` `Google Apps Script` `Google Диск` `Wialon API` `Автодор` `Платон` `ИИ-агент`

<a name="system"></a>

## Архитектура отчётности

<picture><img src="assets/blueprint.svg" alt="Реестр «Техника по дням» объединяет данные из 1С и Wialon, выгрузки по платным дорогам из кабинетов «Автодор» и «Платон» и комментарии сотрудников. Из реестра формируются девять отчётов для отделов и руководства." width="100%"></picture>

## Отчёты на основе общего реестра

Логисты и механики используют данные о пробеге из реестра «Техника по дням». По ним логисты оценивают выручку на километр, а механики проверяют статусы машин и планируют обслуживание.

<table>
<tr><td align="center" width="34%"><a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/transport-economics"><img src="../../assets/navigation/related-transport-economics.svg" width="235" alt="Экономика перевозок"></a></td><td width="66%">Как найти причины отставания от плана по выручке.</td></tr>
<tr><td align="center" width="34%"><a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/fleet-availability"><img src="../../assets/navigation/related-fleet-availability.svg" width="235" alt="КТГ автопарка"></a></td><td width="66%">Как проверить отметки механика по фактическому пробегу.</td></tr>
<tr><td align="center" width="34%"><a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/fleet-service"><img src="../../assets/navigation/related-fleet-service.svg" width="235" alt="Регламентные работы"></a></td><td width="66%">Как определить, какие узлы требуют обслуживания.</td></tr>
</table>

## Автономность и устойчивость системы

<p align="justify">Предусмотрел автоматическое обновление исторических данных, обработку изменений задним числом, защиту от дублирования записей и учёт изменений состава автопарка.</p>

<p align="justify">Автоматизировал подготовку рабочих файлов для всех отделов на каждый новый отчётный период. С наступлением нового года или месяца система самостоятельно создаёт на Google Диске соответствующую структуру папок и формирует рабочие таблицы для каждого подразделения.</p>

<p align="justify"><strong>Система работает по расписанию и не требует ежедневного обслуживания со стороны аналитика.</strong></p>

<a name="impact"></a>

## Что изменилось для сотрудников

<p align="justify">Сотрудникам больше не требуется самостоятельно собирать отчёты, переносить данные между таблицами и работать со сложными формулами. Их участие свелось к проверке отклонений и предоставлению комментариев в рамках своей зоны ответственности.</p>

<p align="justify"><strong>Качество отчётности стало значительно меньше зависеть от уровня владения Excel и Google Таблицами конкретного сотрудника.</strong></p>

---

<p align="center"><a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/materials-reconciliation"><img src="../../assets/navigation/prev-materials-reconciliation.svg" width="198" alt="Стройматериалы"></a> &nbsp; <a href="https://github.com/Pynzar/analytics-and-automation#projects"><img src="../../assets/navigation/all-projects.svg" width="155" alt="Все проекты"></a> &nbsp; <a href="https://github.com/Pynzar/analytics-and-automation/tree/main/cases/service-finance"><img src="../../assets/navigation/next-service-finance.svg" width="238" alt="Экономика автосервиса"></a></p>

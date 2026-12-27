# RMZ KZ — credits и provenance

Этот файл фиксирует авторов и лицензии ресурсов, которые разрешены к использованию либо исследовались. Исследование Sketchfab не означает, что модель включена в игру.

## Текущие разрешённые источники

| Источник | Автор/организация | Лицензия | Роль | Ссылка |
|---|---|---|---|---|
| Kenney Car Kit | Kenney | CC0 1.0 | Разрешённый кандидат для трафика и оригинальных stylized cars | [asset page](https://kenney-assets.itch.io/car-kit) |
| Quaternius Cars Pack | Quaternius | CC0 | Разрешённый кандидат для трафика после конвертации | [asset page](https://quaternius.com/packs/cars.html) |
| Khronos Car Concept | Darmstadt Graphics Group / Khronos glTF Sample Assets | CC BY 4.0 | Оригинальный concept-car substitute; требуется атрибуция | [model](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept), [license](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/REUSE.toml) |
| Poly Haven | Poly Haven и указанные авторы | CC0 | Окружение, props и материалы после проверки конкретного файла | [license](https://polyhaven.com/license) |

## Исследованные, но не включённые Sketchfab-модели

Полная таблица URL, авторов, заявленных лицензий, download-статуса и причин отказа находится в [docs/ASSETS_LICENSES.md](docs/ASSETS_LICENSES.md). Ни одна из брендированных моделей из этого исследования не была скачана или добавлена в репозиторий.

Основные причины отказа:

- `CC BY-NC` и `CC BY-NC-SA` запрещают требуемое коммерческое использование;
- у `CC BY`-карточек не подтверждены upstream-права на геометрию и текстуры;
- некоторые описания прямо ссылаются на CSR2 или сторонние материалы;
- свободная кнопка Download не является доказательством права на redistribution.

## Правила атрибуции при добавлении ресурса

Для каждого принятого бинарного asset нужно сохранить рядом:

- URL страницы и дату проверки;
- имя автора и SPDX-лицензию;
- оригинальный `License.txt`/`NOTICE`, если он есть;
- SHA-256 архива и экспортированного файла;
- список изменений: оптимизация, LOD, конвертация, переименование материалов.

## Статус

На дату последнего обновления в репозитории нет скачанных Sketchfab-моделей. Это намеренно: проект не должен распространять модели с неподтверждённой цепочкой прав.

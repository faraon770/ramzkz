# RMZ KZ — проверка Sketchfab vehicle assets

Дата проверки: 2026-12-27
Область: точные URL из технического задания
Статус: исследование; бинарные файлы не скачивались и в игру не добавлялись.

## Как читать результаты

`Download` означает, что на карточке отображается кнопка загрузки модели или это подтверждено индексированной карточкой Sketchfab. Это не означает, что файл разрешено перераспределять в публичной игре.

`Карточка заявляет` означает только метаданные, опубликованные пользователем Sketchfab. Для публичного коммерческого проекта отдельно требуется проверить происхождение геометрии, текстур и брендинга. Реальная марка автомобиля и её эмблемы также не становятся свободными по лицензии 3D-файла.

Правило RMZ KZ: модель не включается в репозиторий, пока не подтверждены лицензия на перераспределение, авторство/upstream-происхождение и отсутствие конфликтующих ограничений. Поэтому в рамках этой проверки файлы не скачивались.

## Результаты по URL из ТЗ

| Автомобиль | Точный URL | Автор карточки | Download | Лицензия, указанная карточкой | Решение RMZ KZ |
|---|---|---|---|---|---|
| Lada Priora | [VAZ Priora FREE](https://sketchfab.com/3d-models/vaz-priora-free-8e04c24b03fc4a8fb01c6c064dbd6074) | Haderium (`@apophisalkogang`) | Да | CC BY | **Не скачивать**: 1M треугольников; происхождение геометрии и права на бренд/модель не подтверждены автором |
| Toyota Camry XV80 | [CAMRY XV80 2025](https://sketchfab.com/3d-models/camry-xv80-2025-1cac877105eb4188ba92e8e4991a8213) | John Smith (`@johnsmith1202`) | Да | CC BY по доступной карточке/индексу | **Не скачивать**: нужна проверка upstream-источников и прав на бренд; карточка недостаточна для redistribution clearance |
| Mercedes-Benz W124 E500 | [Mercedes-Benz 500E (W124)](https://sketchfab.com/3d-models/mercedes-benz-500e-w124-a7aaa03209bd46a2a37e294935367bd7) | DR1KING100K | Да | CC BY | **Не скачивать**: карточка соответствует 500E, но происхождение кузова, текстур и брендовых элементов не подтверждено |
| BMW E34 | [BMW E34 5-Series 1987–1996](https://sketchfab.com/3d-models/bmw-e34-5-series-1987-1996-1cdb8a361e5c487c9218bbccd2575efa) | Mercedesiarz_2025 (`@szymonpasterczyk`) | Да | CC BY | **Не скачивать**: 611.6k треугольников; нет подтверждённой цепочки прав на исходники |
| BMW E60, вариант 1 | [BMW M5 e60](https://sketchfab.com/3d-models/bmw-m5-e60-8e36837e02ea4b1c8f19fc45e7da53cb) | stangaub | Да | CC BY | **Не скачивать**: 3.5M треугольников; требуется подтверждение происхождения и отдельная оптимизация после разрешения |
| BMW E60, вариант 2 | [BMW 5-Series E60 2008](https://sketchfab.com/3d-models/bmw-5-series-e60-2008-d1d98103c93142c9a54b217675d91165) | Не подтверждено в доступной карточке | Статус не подтверждён | Лицензия не подтверждена | **Не скачивать** |
| Toyota Camry XV70 | [2022 Toyota Camry XV70 Hybrid](https://sketchfab.com/3d-models/2022-toyota-camry-xv70-hybrid-7dfec078039643fe8480bbf24c7cb683) | 007 (`@tangwang920`) | Да | CC BY по доступной карточке/индексу | **Не скачивать**: в ранее сохранённых исследованиях фигурировала другая лицензия и сторонние кредиты; конфликт нужно разрешить у автора до использования |
| Lexus GS430 | [2004 Lexus GS 430](https://sketchfab.com/3d-models/2004-lexus-gs-430-a9f5713e8a4349458085b96d9fea4000) | OUTPISTON | Да | CC BY-NC-SA | **Запрещено для RMZ KZ**: NonCommercial и ShareAlike несовместимы с планируемой публичной коммерческой переработкой |
| Mercedes-AMG G63, вариант 1 | [2020 Mercedes-Benz G-Class AMG G 63](https://sketchfab.com/3d-models/2020-mercedes-benz-g-class-amg-g-63-64db1862be754722bbf4f23695bf06a5) | Ddiaz Design (`@ddiaz-design`) | Да | CC BY-NC-SA | **Запрещено**: описание указывает `Based on a CSR2 3d model` и сторонние кредиты; NonCommercial/ShareAlike и upstream-риск |
| Mercedes-AMG G63, вариант 2 | [Mercedes-Benz G63 AMG (W464)](https://sketchfab.com/3d-models/mercedes-benz-g63-amg-w464-3b25ec59233a4a82a6732b0a1419e553) | ceron_alex (`@ceron_alex`) | Да | CC BY-NC | **Запрещено**: NonCommercial прямо исключает коммерческое использование |

## Вывод по допуску

На основании только открытых карточек Sketchfab ни одна из перечисленных брендированных моделей не допущена в публичный RMZ KZ. Даже CC BY-карточки требуют письменного подтверждения автора о происхождении mesh/текстур и праве на перераспределение в составе веб-игры. Модели с `NC` или `NC-SA` не скачиваются.

### Что можно запросить у автора перед скачиванием

1. Подтверждение, что автор владеет mesh, текстурами, материалами и интерьером либо имеет право их перераспределять.
2. Явное разрешение включить оптимизированный GLB и производные LOD в open-source репозиторий и GitHub Pages.
3. Подтверждение отсутствия extracted assets из игр/конфигураторов, включая CSR2, GTA, Forza и закрытые каталоги.
4. Полное имя/ссылку автора для атрибуции и текст обязательной лицензии.

## Разрешённые alternatives для текущего проекта

Эти ресурсы не являются точными BMW, Lada, Toyota, Mercedes или Lexus и не должны называться такими в UI:

| Asset | Лицензия | Использование |
|---|---|---|
| [Kenney Car Kit](https://kenney-assets.itch.io/car-kit) | CC0 1.0 | Трафик и оригинальные стилизованные автомобили |
| [Quaternius Cars Pack](https://quaternius.com/packs/cars.html) | CC0 | Трафик после конвертации в GLB; сохранить License.txt |
| [Khronos Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) | CC BY 4.0 | Оригинальный concept-car substitute с атрибуцией |
| [Poly Haven](https://polyhaven.com/license) | CC0 | Окружение, props и материалы; проверять конкретный asset |

## Что сознательно не сделано

- Модели по этим URL не скачивались.
- Ни одна карточка не была выдана за юридически очищенный asset.
- В `src/` не вносились изменения.
- Красный/прямоугольный placeholder не был заменён сомнительным файлом.

## Источники проверки

- [Sketchfab license overview](https://sketchfab.com/blogs/community/wp-content/uploads/2021/08/seller-handbook-2021.pdf#page=12)
- [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)
- [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)

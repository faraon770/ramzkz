# RMZ KZ — проверка легальных vehicle assets

Дата проверки: 2026-12-27
Статус: исследование; бинарные файлы не скачивались и в игру не добавлялись.

## Критерий допуска

Asset допускается в публичную веб-игру только если одновременно подтверждены:

1. прямая страница источника и автор;
2. лицензия, разрешающая коммерческое использование и перераспределение;
3. понятное происхождение геометрии, материалов и текстур;
4. соответствие нужной модификации либо явная маркировка как оригинального/стилизованного substitute.

Свободная загрузка, отметка `downloadable` или пользовательская карточка Sketchfab сами по себе не подтверждают цепочку прав на геометрию реального автомобиля, логотипы и производные материалы. Поэтому найденные брендированные модели не объявляются безопасными к интеграции без письменного подтверждения автора и проверки исходников.

## Результат по девяти автомобилям из ТЗ

| Автомобиль | Проверенный источник | Автор / лицензия | Формат | Статус для RMZ KZ |
|---|---|---|---|---|
| BMW E34 M5 3.8 | [Sketchfab — E34 tag](https://sketchfab.com/tags/e34) | Автор и лицензия конкретного результата не подтверждены карточкой тега | Не подтверждён | **Не допускать**: нет проверяемой лицензии точной модели |
| BMW E60 M5 V10 | [BMW M5 (E60)](https://sketchfab.com/3d-models/bmw-m5-e60-02b103c91e0947cb940a769851e69dd6) | Mona x Supercars; карточка заявляет CC BY, но происхождение геометрии нужно подтвердить у автора | Downloadable, формат проверить в карточке | **Условный кандидат**: запросить подтверждение прав и сохранить атрибуцию; не включать автоматически |
| Lada Priora Turbo | [LADA Priora](https://sketchfab.com/3d-models/lada-priora-9d3fd7a870464a33a98fda41c818578b) | Лицензия и право на точную Turbo-модификацию не подтверждены | Не подтверждён | **Не допускать** |
| Toyota Camry XV70 3.5 V6 | [2022 Toyota Camry XV70 Hybrid](https://sketchfab.com/3d-models/2022-toyota-camry-xv70-hybrid-032e14c718cb4e7e8fbd5b968cb79d04) | Заявлена CC BY-NC-SA; описание содержит сторонние кредиты, включая GTA-модификацию | Не использовать | **Не допускать**: другая силовая версия и неочищенная цепочка прав |
| Toyota Camry XV80 2.5 Hybrid | [2025 Toyota Camry XV80 Hybrid](https://sketchfab.com/3d-models/2025-toyota-camry-xv80-hybrid-53f8cbf2483940fba956f4e740a3a4ae) | Заявлена CC BY-NC-SA; описание ссылается на внешний исходный 3D-модельный материал | Не использовать | **Не допускать** до письменного разрешения всех upstream-авторов |
| Mercedes-Benz W124 E500 | [Mercedes W124](https://sketchfab.com/3d-models/mercedes-w124-4f6f1811e7de4065a52e95a716bbce98) | Страница заявляет CC BY; авторство исходной геометрии и именно E500 не подтверждены | Downloadable, формат проверить в карточке | **Только референс**: не выдавать за E500 и не включать без проверки происхождения |
| Lexus GS430 S190 | [Sketchfab — Lexus GS tag](https://sketchfab.com/tags/lexusgs) | Лицензия конкретной карточки `2004 Lexus GS 430` не подтверждена | Не подтверждён | **Не допускать** |
| Lexus LS460 AWD | Точный LS460 AWD с подтверждёнными GLB/GLTF и лицензией в проверенных источниках не найден | — | — | **Не найдено**; нужен оригинальный substitute или письменная лицензия |
| Mercedes-AMG G63 4.0 Biturbo | [Brabus G63](https://sketchfab.com/3d-models/brabus-g63-de28fddeadd942649162aa58606e8f31) | Страница заявляет CC BY; это Brabus G63 800 Widestar 2020, а не штатный AMG G63 | Downloadable, формат проверить в карточке | **Не допускать как точный G63** |

Итог: на дату проверки нет ни одной найденной модели, которую можно одновременно подтвердить как точную модификацию из ТЗ, легально очищенную по происхождению и безопасную для включения в публичный репозиторий без дополнительного разрешения. Это не блокирует оригинальные модели без эмблем и торговых марок.

## Разрешённые оригинальные и CC0 alternatives

Эти наборы легальны для использования, но **не являются точными копиями** BMW, Lada, Toyota, Mercedes или Lexus. Их можно применять как трафик, временный визуальный класс или основу для полностью оригинальных кузовов без логотипов.

| Asset | Автор | Лицензия и подтверждение | Пригодность |
|---|---|---|---|
| [Kenney Car Kit](https://kenney-assets.itch.io/car-kit) | Kenney (Assets) | CC0 1.0; страница прямо разрешает commercial use и перераспределение; более 40 моделей, OBJ/FBX/glTF | **Рекомендуется для трафика** и оригинальных стилизованных машин; low-poly, не точные автомобили из ТЗ |
| [Quaternius Cars Pack](https://quaternius.com/packs/cars.html) | Quaternius | CC0; 8 моделей, FBX/OBJ/Blend; страница указывает personal и commercial use | **Рекомендуется для трафика**; перед web-интеграцией конвертировать в GLB и сохранить `License.txt` из архива |
| [Khronos ToyCar](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ToyCar) | Guido Odendahl; scene/material edits Eric Chadwick | [LICENSE.md](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/Models/ToyCar/LICENSE.md): model files CC0-1.0; logos/trademarks excluded | Только технический тест GLB/PBR/import; не игровой автомобиль из ТЗ |
| [Khronos Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) | Darmstadt Graphics Group GmbH / Khronos sample assets | [REUSE.toml](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/REUSE.toml): CC BY-4.0 для asset; Khronos marks/trademarks исключены | Лучший легальный **оригинальный concept-car substitute**; нужна атрибуция, удаление/неиспользование исключённых знаков |
| [Kenney City Kit (Roads)](https://kenney-assets.itch.io/city-kit-roads) | Kenney (Assets) | CC0 1.0; более 65 моделей, glTF/OBJ/FBX/DAE/STL; commercial use разрешён | **Рекомендуется для трафика и дороги**: барьеры, highway pieces, фонари, construction fences |
| [Poly Haven — models](https://polyhaven.com/models) | Poly Haven и указанные авторы | [License](https://polyhaven.com/license): все модели CC0, original/donated work, redistribution разрешена | Окружение, props и материалы; конкретная машина должна быть проверена на странице asset |

## Трафик: безопасная комбинация

Для NPC-трафика без сомнительных GTA/Forza extracts рекомендуется:

1. Kenney Car Kit как основной набор машин, фургонов и грузовых вариантов.
2. Quaternius Cars Pack как второй силуэтный набор после конвертации FBX/OBJ/Blend → GLB.
3. Kenney City Kit (Roads) для road props, барьеров, фонарей и дорожных деталей.
4. Оригинальный non-branded concept-car на базе Khronos Car Concept для нескольких premium NPC.

Каждый экспортированный GLB должен иметь рядом `ASSET_LICENSE.json` с URL, автором, SPDX-идентификатором, датой проверки и SHA-256 архива/файла. Нельзя переименовывать CC0 stylized vehicle в `BMW E34`, `Camry` или другую реальную модель и тем самым создавать ложное соответствие ТЗ.

## Рекомендация по девяти playable cars

Безопасный производственный вариант — заказать или создать оригинальные кузова, вдохновлённые классом и пропорциями целевых машин, но без эмблем, шильдиков и защищённых текстур; в UI использовать нейтральные названия (`E34-class`, `W124-class` и т. п.) до получения лицензии. Для exact branded cars нужны письменные права от автора конкретной 3D-модели и отдельная проверка использования автомобильных товарных знаков.

## Что сознательно не сделано

- Модели и текстуры не скачивались.
- Сомнительные пользовательские модели и GTA/Forza extracts не включались.
- В `src/` и runtime не вносились изменения.
- CC0 alternatives не выдаются за точные автомобили из ТЗ.

## Следующие действия

1. Для трафика выбрать Kenney Car Kit + Quaternius и проверить содержимое архивов перед коммитом.
2. Для playable roster заказать/создать 9 оригинальных non-branded GLB либо получить письменные разрешения на exact models.
3. При добавлении каждого asset сохранить лицензию, автора, URL и checksum в репозитории.

## Лицензионные справочники

- [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)
- [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/)
- [Creative Commons Attribution-NonCommercial-ShareAlike 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
- [Sketchfab — license overview](https://sketchfab.com/blogs/community/wp-content/uploads/2021/08/seller-handbook-2021.pdf#page=12)


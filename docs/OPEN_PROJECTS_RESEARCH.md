# Исследование открытых проектов для RMZ KZ

Дата исследования: 27 декабря 2026 года  
Исследованные ревизии:

- [daranjacquet/open-road](https://github.com/daranjacquet/open-road) — `bac75045391f6def3e2b83a8c297f1bbd9340dd1`.
- [penguinww/apex-horizon](https://github.com/penguinww/apex-horizon) — `7dcfb4fe9e450022df8d2999b69a4b543bd3850e`.
- [rupampoddar/city-driving](https://github.com/rupampoddar/city-driving) — `b0196fd3eab9cfcfa33c0cd08b20964c37723132`.
- [karan926561-hub/car-simulator](https://github.com/karan926561-hub/car-simulator) — `fe2e6ada7006dd0eb25979147a9026affc63e121`.

Исследовательские копии находятся локально в `research/` и не включаются в production-сборку.
Из этих проектов в RMZ KZ не копировались код, модели, текстуры или звук.

## Итог совместимости

| Проект | Лицензия кода | Ассеты | Что можно использовать | Ограничение |
| --- | --- | --- | --- | --- |
| `open-road` | MIT (`package.json`, `LICENSE`) | Автомобили CC BY 4.0, отдельные ассеты с собственными условиями | Архитектурные идеи и, при необходимости, код с сохранением MIT-уведомления; подходы к Rapier, raycast-подвеске, GLB-пайплайну, damage и adaptive quality | Нельзя переносить автомобильные GLB без атрибуции CC BY и проверки каждой исходной модели; лицензии не распространяются автоматически на сторонние ассеты |
| `apex-horizon` | Лицензия не обнаружена | В репозитории нет готовых GLB/текстур/звуков; CDN-ассеты предполагаются внешними | Только независимый визуальный/архитектурный референс: mobile landscape, PBR pipeline, IndexedDB cache, камеры, bloom, quality scaling | Код и ассеты не копировать и не распространять без письменного разрешения автора |
| `city-driving` | MIT (`LICENSE`, `package.json`) | Автор прямо указывает: моделей, текстур и sound-файлов нет, всё генерируется кодом | Процедурные дороги/город, baked shadows, InstancedMesh-трафик, procedural audio, Rapier vehicle, HUD metrics; код совместим при сохранении MIT notice | Это стилизованная процедурная графика, а не источник реалистичных брендированных автомобилей |
| `car-simulator` | MIT (`LICENSE`) | Только файл лицензии, исходной реализации и ассетов в ревизии нет | Ничего переносимого; можно учитывать только наличие MIT-лицензии | Недостаточно содержимого для технической интеграции или визуального сравнения |

## `open-road`: наиболее полезные решения

Проект использует Three.js, Rapier и фиксированный physics step. Изучены `src/vehicle/Vehicle.ts`,
`src/vehicle/tire.ts`, `src/vehicle/drivetrain.ts`, `src/core/physics.ts`, `src/render/camera.ts`,
`src/render/scene.ts`, `src/render/quality.ts`, `src/damage/*`, `src/world/*`, `src/audio/*`,
`scripts/build-models.mjs` и `CREDITS.md`.

Совместимые с RMZ KZ решения:

1. Один динамический Rapier body на автомобиль и четыре raycast-точки подвески. Пружины, демпферы,
   anti-roll и tyre forces применяются в fixed step; колёса остаются визуальными объектами. Это хорошо
   соответствует текущему `VehicleRuntime` и не требует четырёх дополнительных rigid bodies.
2. Разделение `vehicle`, `damage`, `render`, `world`, `audio`, `game` и `ui`. Такой порядок зависимостей
   уменьшает конфликт между физикой и Three.js-сценой.
3. GLB-пайплайн через Blender: импорт, нормализация масштаба, разбиение видимых частей, настройка
   колёс/материалов, meshopt-сжатие и загрузка через отдельный renderer layer.
4. Адаптивное разрешение и качество с контролем frame time. Это применимо для iPhone: сначала снижается
   DPR и тяжёлые постэффекты, а не логическая частота Rapier.
5. Повреждения можно делать гибридно: Rapier сохраняет жёсткий chassis, а визуальная деформация и
   отсоединяемые панели обновляются ограниченным бюджетом raycast-операций.
6. Динамический мир и terrain worker — полезный образец для дальних объектов, но для RMZ KZ следует
   оставить детализированными только ближайший участок трассы и активный трафик.

Что не переносим напрямую:

- три автомобиля из `open-road` имеют CC BY 4.0 и требуют сохранения атрибуции, ссылки на источник и
  указания изменений; они не являются моделями BMW/Toyota/Mercedes из ТЗ;
- полную систему деформации на сотнях лучей пока не добавляем без профилирования на iPhone;
- F-16 и самолётную часть не относим к области RMZ KZ.

## `apex-horizon`: референс без права копирования

В репозитории есть рабочий набор Three.js/Rapier-модулей: `VehiclePhysics.ts` с raycast suspension,
`CameraController.ts` с chase/hood/cockpit/orbit, `RendererPipeline.ts` с ACES, bloom и dynamic DPR,
`AssetManager.ts` с IndexedDB cache, а также procedural textures, traffic, garage и Web Audio.

Практически полезны следующие идеи, реализуемые независимо:

- mobile-first landscape layout с безопасной зоной и несколькими схемами touch steering;
- явные quality presets и адаптация DPR по длительности кадра;
- отдельные camera anchors для cockpit/hood/chase/orbit;
- кэширование загруженных ассетов и версия manifest.

Но у репозитория нет `LICENSE` и не заявлена лицензия в метаданных GitHub. Поэтому код, структуру
файлов, тексты, модели и внешние ассеты нельзя включать в RMZ KZ. Допустимо только использовать
общие инженерные идеи, реализованные заново.

## `city-driving`: совместимый процедурный образец

Проект распространяется под MIT. В README явно указано, что моделей, текстур и sound-файлов нет:
автомобили, город, тени, окружение и звук генерируются кодом. Изучены `src/vehicle.ts`,
`src/car-models.ts`, `src/car-mesh.ts`, `src/city/*`, `src/city/traffic.ts`, `src/chase-camera.ts`,
`src/engine-synth.ts`, `src/tyre-synth.ts`, `src/hud.ts` и `src/weather.ts`.

Совместимые решения:

- tyre model с контактной скоростью, нагрузкой колеса и friction circle вместо одной силы lateral grip;
- `setAdditionalMassProperties` для массы, центра тяжести и инерции Rapier;
- InstancedMesh для повторяющегося трафика и объектов окружения;
- procedural engine/tyre synthesis в AudioWorklet без обязательных бинарных файлов;
- baked shadow texture для города и batch-геометрия дорог;
- отображение `renderer.info.memory`, draw calls и JS heap в диагностическом HUD;
- fixed timestep + interpolation для плавного рендера.

Эти подходы подходят RMZ KZ после адаптации к существующим контрактам. При прямом переносе фрагмента
кода нужно сохранить MIT copyright notice в `CREDITS.md`/`NOTICE`, но предпочтителен самостоятельный
реализационный вариант, чтобы не связывать текущую архитектуру с чужими именами модулей.

## `car-simulator`

На указанной ревизии репозиторий содержит только `LICENSE` MIT. Исходников, package manifest, сцены,
моделей, текстур и документации нет. Техническое сравнение физики, камер и графики невозможно; проект
не является источником для интеграции.

## Рекомендации для RMZ KZ

### Разрешено и оправдано

- продолжить собственную Rapier-физику с raycast-подвеской, mass properties и friction circle;
- перенести в собственную реализацию идеи `open-road`/`city-driving` для fixed step, инстансинга,
  adaptive DPR, procedural audio и diagnostics;
- использовать MIT-код только с сохранением авторских уведомлений и списка изменений;
- брать модели и HDR/PBR-ресурсы только из источников с отдельной подтверждённой лицензией и записывать
  автора, URL, лицензию и изменения в `CREDITS.md`.

### Запрещено на текущем этапе

- копировать код или ассеты `apex-horizon` до получения лицензии;
- считать публичный Sketchfab/GitHub URL доказательством права на распространение модели;
- добавлять CC BY-модели `open-road` без обязательной атрибуции и проверки исходного файла;
- выдавать процедурную модель `city-driving` за точную копию реального автомобиля;
- коммитить исследовательские копии репозиториев или их бинарные ассеты в production.

## Первые совместимые технические шаги

1. Сохранить текущие контракты RMZ KZ и заменить только визуальный слой автомобиля на loader-approved GLB.
2. Вынести для ближайших автомобилей wheel/suspension anchors, PBR materials и LOD из отдельного
   `vehicleScene`-слоя.
3. Перейти на fixed-step physics + interpolation, затем проверить 0–100, braking и steering unit tests.
4. Добавить InstancedMesh для дальнего трафика и batch roads/markings для снижения draw calls.
5. Снимать production screenshots и записывать `renderer.info.render.calls`, `triangles`, `geometries`,
   `textures`, average FPS и p1 frame time в QA-отчёт.

Исследование не меняет `src/` и не утверждает, что какой-либо сторонний автомобиль уже разрешён для
распространения в RMZ KZ.

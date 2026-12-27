# Безопасный assets pipeline

Модуль `src/assets` отделяет метаданные лицензий от загрузки бинарных моделей. Каталог основан на `docs/ASSETS_LICENSES.md`.

## Оптимизация GLB/GLTF

Производственный opt-in pipeline находится в `scripts/assets/optimize-assets.mjs`, а бюджеты — в `scripts/assets/optimization-config.json`. Он не скачивает и не создаёт модели: входной файл должен быть явно передан владельцем проекта.

```powershell
npm run assets:optimize -- .\incoming\vehicle.glb .\public\assets\vehicles player
npm run assets:validate -- .\public\assets\vehicles\vehicle.player.hero.glb player
```

Профили: `player` — максимум 150 000 треугольников и текстуры до 1024×1024; `traffic` — 20 000 и 1024×1024; `distant` — 8 000 и 512×512. Для каждого входного файла создаются уровни `hero`, `mid`, `far`. Pipeline применяет Meshopt, WebP и упрощение геометрии, затем перечитывает каждый GLB через `NodeIO`, считает треугольники и проверяет размеры текстур. При превышении бюджета команда завершается с ошибкой.

Пути `incoming/` и `public/assets/vehicles/` являются примерами. В репозитории намеренно нет бинарных моделей: лицензия и происхождение каждого файла должны быть подтверждены отдельно.

## Правила

- В каталог внесены все девять машин из ТЗ, но ни одна не имеет статуса `approved`: подтверждённых для перераспределения точных GLB/GLTF не найдено.
- Khronos Toy Car — единственный допущенный CC0 asset. Он имеет `kind: technical-placeholder` и `isPlaceholder: true`; это технический образец импортера, а не BMW, Toyota, Mercedes, Lexus или Lada.
- `loadVehicleAsset` не делает запрос для `research-only`/`unavailable` записей. Для placeholder требуется явный `allowPlaceholder: true`.
- В репозиторий не добавляются бинарные модели и текстуры с сомнительным происхождением.

## Hooks

- `applyVehicleMaterials` назначает PBR-подобные материалы кузова и стёкол.
- `createKazakhstanPlate` создаёт визуальный номер с регионом `KZ` без утверждения, что это официальный номер конкретного автомобиля.
- `createWheelHooks`/`findWheelNodes` дают вращение колёс и поворот передних колёс.
- `loadVehicleAsset` загружает GLB/GLTF только после проверки metadata.

Модуль намеренно не подключён к `src/main.ts`: до получения прав нельзя показывать placeholder как одну из машин игры или подменять им точную модель.

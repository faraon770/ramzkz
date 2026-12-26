# Безопасный assets pipeline

Модуль `src/assets` отделяет метаданные лицензий от загрузки бинарных моделей. Каталог основан на `docs/ASSETS_LICENSES.md`.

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

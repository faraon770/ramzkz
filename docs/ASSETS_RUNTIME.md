# Runtime GLTF pipeline

`src/assets` теперь содержит runtime-слой для легально допущенных GLB/GLTF:

- `VehicleAssetPipeline` кэширует один `Promise` на URL и публикует состояния `idle`, `loading`, `ready`, `error`, `blocked` через `getState()`;
- `getAssetAdmissionState()` блокирует недопущенные или неподтверждённые assets до сетевого запроса;
- `createGLTFLoader({ draco: { decoderPath } })` подключает `DRACOLoader` только когда путь декодера задан;
- `normalizeVehicleScale()` приводит максимальный горизонтальный габарит модели к 4.7 м (или заданному `targetLength`);
- `createVehicleScene()` отдаёт hooks для колёс, фар/стоп-сигналов/поворотников и салона;
- `describeVehicleAsset()` возвращает явный статус для UI. Pipeline не создаёт красный прямоугольник, placeholder или другую геометрию вместо отсутствующей модели.

Пример:

```ts
const pipeline = new VehicleAssetPipeline();
const asset = await pipeline.load({
  metadata,
  url: './assets/vehicles/e34/e34_original.glb',
  draco: { decoderPath: './draco/' },
  targetLength: 4.72,
});
const { root, hooks } = createVehicleScene(asset);
hooks.wheels.rotate(speedMps, dt);
hooks.lights.setHeadlights(true);
```

Отсутствующий или заблокированный asset отображается только как состояние (`blocked`/`error`), а не как визуальная подмена автомобиля.

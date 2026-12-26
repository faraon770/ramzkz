import type { VehicleAssetMetadata } from './types';

/**
 * Список проверенных решений из docs/ASSETS_LICENSES.md.
 * Важное ограничение: research-only записи намеренно не содержат URL загрузки.
 */
export const VEHICLE_ASSET_CATALOG: readonly VehicleAssetMetadata[] = [
  { id: 'e34', displayName: 'BMW E34 M5 3.8', kind: 'vehicle', availability: 'unavailable', license: 'unverified', redistributionAllowed: false, isPlaceholder: false, notes: 'Точная GLB/GLTF-модель с проверяемой лицензией не найдена.' },
  { id: 'e60', displayName: 'BMW E60 M5 V10', kind: 'vehicle', availability: 'research-only', license: 'CC-BY-4.0', redistributionAllowed: false, isPlaceholder: false, notes: 'Условный кандидат; происхождение геометрии и права на перераспределение требуют ручного подтверждения.' },
  { id: 'priora', displayName: 'Lada Priora Turbo', kind: 'vehicle', availability: 'unavailable', license: 'unverified', redistributionAllowed: false, isPlaceholder: false, notes: 'Точная Turbo-модификация и проверяемая лицензия не найдены.' },
  { id: 'camry70', displayName: 'Toyota Camry XV70 3.5 V6', kind: 'vehicle', availability: 'research-only', license: 'CC-BY-NC-SA-4.0', redistributionAllowed: false, isPlaceholder: false, notes: 'Кандидат не совпадает с силовой версией и содержит внешние кредиты; не интегрировать.' },
  { id: 'camry80', displayName: 'Toyota Camry XV80 2.5 Hybrid', kind: 'vehicle', availability: 'research-only', license: 'CC-BY-NC-SA-4.0', redistributionAllowed: false, isPlaceholder: false, notes: 'Цепочка прав не очищена; не интегрировать до письменного подтверждения.' },
  { id: 'w124', displayName: 'Mercedes-Benz W124 E500', kind: 'vehicle', availability: 'research-only', license: 'CC-BY-4.0', redistributionAllowed: false, isPlaceholder: false, notes: 'Найден W124 без подтверждения модификации E500 и происхождения всех материалов.' },
  { id: 'gs430', displayName: 'Lexus GS430 S190', kind: 'vehicle', availability: 'unavailable', license: 'unverified', redistributionAllowed: false, isPlaceholder: false, notes: 'Лицензия конкретной модели не подтверждена.' },
  { id: 'ls460', displayName: 'Lexus LS460 AWD', kind: 'vehicle', availability: 'unavailable', license: 'unverified', redistributionAllowed: false, isPlaceholder: false, notes: 'Точная модель с GLB/GLTF и явной лицензией не найдена.' },
  { id: 'g63', displayName: 'Mercedes-AMG G63 4.0 Biturbo', kind: 'vehicle', availability: 'research-only', license: 'CC-BY-4.0', redistributionAllowed: false, isPlaceholder: false, notes: 'Найден Brabus G63, а не штатный G63; не выдавать за точное соответствие.' },
  { id: 'khronos-toy-car', displayName: 'Khronos Toy Car (technical placeholder)', kind: 'technical-placeholder', availability: 'approved', license: 'CC0-1.0', sourceUrl: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ToyCar', licenseUrl: 'https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/Models/ToyCar/LICENSE.md', attribution: 'Khronos Group glTF Sample Assets', redistributionAllowed: true, isPlaceholder: true, notes: 'CC0 технический образец импортера; не является автомобилем из ТЗ и не должен называться BMW, Toyota, Mercedes или Lexus.' },
];

export function getAssetMetadata(id: string): VehicleAssetMetadata | undefined {
  return VEHICLE_ASSET_CATALOG.find((asset) => asset.id === id);
}

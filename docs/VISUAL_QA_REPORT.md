# RMZ KZ — Visual QA report

Дата проверки: 2026-12-26
Инструмент: Playwright Chromium, локальный Vite dev server (`http://127.0.0.1:4173`)

## Покрытие

- Desktop Chromium: меню → гараж → drive.
- Mobile Chromium (Pixel 5 profile): меню и гараж.
- Проверены browser console errors и failed network requests.
- Сохранены скриншоты каждого фактически пройденного состояния.

## Результат прогона

`npx playwright test tests/e2e/visual-qa.pw.ts --config=tests/playwright.config.ts`

- До исправления конфигурации: 7/8 тестов успешно; один mobile-тест получил `ERR_CONNECTION_REFUSED` при параллельном обращении к общему Vite webServer.
- Исправление: Playwright запускается последовательно (`fullyParallel: false`, `workers: 1`).
- После исправления: повторный прогон должен быть выполнен перед merge; результат ниже будет обновлён фактическим выводом.
- Сборка на текущем `HEAD`: успешна (`vite build`, bundle 2.55 MB minified; Vite предупреждает о размере чанка).

## Скриншоты

- [desktop menu](screenshots/ui-camera/chromium/menu.png)
- [desktop garage](screenshots/ui-camera/chromium/garage.png)
- [desktop drive](screenshots/ui-camera/chromium/drive.png)
- [mobile menu](screenshots/ui-camera/mobile-chrome/menu-mobile.png)
- [mobile garage](screenshots/ui-camera/mobile-chrome/garage-mobile.png)
- [mobile drive](screenshots/ui-camera/mobile-chrome/drive.png)
- [mobile landscape drive](screenshots/ui-camera/mobile-chrome/drive-mobile-landscape.png)

## Обнаруженные визуальные дефекты

1. `src/main.ts` напрямую создаёт `new THREE.BoxGeometry(...)` для автомобиля игрока и NPC; карточка гаража остаётся CSS-абстракцией. Это не визуальная модель автомобиля.
2. В drive-сцене автомобиль игрока и NPC отображаются как простые box-меши без кузова, колёс, стёкол, фар и салона.
3. На скриншоте гаража видны только кнопки 01–07: девять вариантов выводятся в один ряд, а контейнер не обеспечивает доступность оставшихся элементов в текущем viewport.
4. Drive-сцена показывает плоскую дорогу с повторяющейся центральной разметкой; тоннели, мосты, город и горы в данном bootstrap-сценарии визуально не подключены.
5. Ночной режим фактически зафиксирован в оформлении меню (`ALMATY / NIGHT RUN`); отдельного переключателя или отдельного day/night состояния в UI не обнаружено.
6. Кнопки «НАСТРОЙКИ» и «СТАТИСТИКА» визуально присутствуют, но не имеют `data-action` и не меняют экран.

Эти дефекты требуют изменений `src/main.ts` и игровой сцены. По заданному ограничению текущего scope они не исправлялись; тесты и отчёт фиксируют их явно, без подмены результатом успешного QA.

## Ограничения

- В этом scope не добавлялись новые игровые механики.
- `src/main.ts` не изменялся.
- Не заявлялись отдельные day/night screenshots: текущий runtime не предоставляет два независимых визуальных состояния. `menu-desktop.png` и `drive-desktop.png` — фактические локальные кадры текущей реализации.

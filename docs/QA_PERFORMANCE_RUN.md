# QA и performance run

Дата: 2026-12-26  
Среда: локальный Windows worktree, Node.js/npm, production build

## Выполненные проверки

| Проверка | Результат |
|---|---|
| `npm run build` | PASS — TypeScript и Vite production build завершились успешно |
| `npm test` | PASS — 14 файлов, 30 тестов |
| Vehicle performance contract | PASS — 9 автомобилей, 0–100 км/ч, торможение и peak speed рассчитаны |
| FrameRateMonitor contract | PASS — 60 FPS sample и защита от отрицательного delta |
| 10-минутный headless/browser run | BLOCKED — локальный Chromium не установлен; CI-конфигурация устанавливает его отдельно |
| FPS avg / 1% low / frame time / memory / draw calls | NOT MEASURED — для этих метрик требуется доступный Chromium DevTools/Playwright runtime |

## Vehicle contract snapshot

Тестовый контракт подтверждает наличие измерений для всех девяти машин. Текущие unit-значения: 0–100 км/ч от 9.03 до 35.58 с, peak speed от 103.4 до 154.2 км/ч, остаточная скорость после 5 секунд торможения — 0 км/ч.

Эти цифры являются результатом `VehicleRuntime`-теста, а не измерением реального браузерного кадра. Они не заменяют физический QA на трассе.

## Ограничения и следующий запуск

Playwright smoke находится в `tests/e2e/smoke.pw.ts`, а CI устанавливает `@playwright/test` и Chromium перед запуском. Для полного прогона локально выполните:

```powershell
npm install --no-save @playwright/test
npx playwright install chromium
npx playwright test --config=tests/playwright.config.ts
```

До появления доступного browser runtime результат по длительной сессии, мобильному управлению, PWA, FPS, памяти и draw calls считается не подтверждённым.

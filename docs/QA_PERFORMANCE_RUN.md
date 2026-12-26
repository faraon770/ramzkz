# QA и performance run

Дата: 2026-12-26  
Среда: локальный Windows worktree, Node.js/npm, production build

## Выполненные проверки

| Проверка | Результат |
|---|---|
| `npm run build` | PASS — TypeScript и Vite production build завершились успешно |
| `npm test` | PASS — 18 файлов, 43 теста |
| Vehicle performance contract | PASS — 9 автомобилей, 0–100 км/ч, торможение и peak speed рассчитаны |
| FrameRateMonitor contract | PASS — 60 FPS sample и защита от отрицательного delta |
| 10-минутный headless/browser run | PASS — Chromium, 600009.5 мс, без падения страницы |
| FPS / frame time / memory | PASS — avg FPS 46.34, p1 frame-time 16.6 мс, p99 33.4 мс, JS heap 11.35 MB |
| Draw calls | NOT MEASURED — renderer.info не экспортируется текущим runtime |

## Vehicle contract snapshot

Тестовый контракт подтверждает наличие измерений для всех девяти машин. После физического pass: 0–100 км/ч от 4.83 до 10.33 с, peak speed от 208.3 до 308.1 км/ч. Эти цифры получены из фиксированной симуляции VehicleRuntime.

Эти цифры являются результатом `VehicleRuntime`-теста, а не измерением реального браузерного кадра. Они не заменяют физический QA на трассе.

## Ограничения и следующий запуск

Playwright smoke находится в `tests/e2e/smoke.pw.ts`, а CI устанавливает `@playwright/test` и Chromium перед запуском. Для полного прогона локально выполните:

```powershell
npm install --no-save @playwright/test
npx playwright install chromium
npx playwright test --config=tests/playwright.config.ts
```

10-минутный прогон подтверждён на desktop Chromium; мобильный smoke подтверждён в mobile emulation. Физический iPhone 17 Pro Max и draw calls остаются непроверенными.

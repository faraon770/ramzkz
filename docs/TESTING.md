# Testing

Минимальная проверка: `npm ci`, `npm run build`, `npm test`, затем ручной запуск `npm run dev` в Chrome на 375px и 1440px. Реальное тестирование iPhone 17 Pro Max и 120 FPS требует физического устройства; эмуляция не считается таким тестом.

## Playwright smoke tests

Конфигурация находится в `tests/playwright.config.ts`, а smoke-сценарии `*.pw.ts` — в `tests/e2e/`. Они запускают Vite на loopback-адресе и проверяют основной безопасный сценарий: меню → гараж → выбор автомобиля → заезд → возврат в меню.

```powershell
npm install --no-save @playwright/test
npx playwright install chromium
npx playwright test --config=tests/playwright.config.ts
```

В CI Chromium устанавливается вместе с системными зависимостями. При падении сохраняются HTML-отчёт, trace, screenshot и video только для неуспешных тестов. Отчёты QA и релиза заполняются по шаблонам `QA_REPORT_TEMPLATE.md` и `RELEASE_REPORT_TEMPLATE.md`.

## CI/CD

`.github/workflows/ci.yml` выполняет build, Vitest и Playwright smoke tests. Успешный push в `master` публикует содержимое `dist/` через GitHub Pages; в настройках репозитория Pages должен быть выбран источник `GitHub Actions`.

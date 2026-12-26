# RMZ KZ release report

Дата проверки: 2026-12-26

## Результат

Release-обвязка подготовлена в ветке `release/rmz-kz` отдельного worktree. `src/main.ts` не изменялся.

Публикация из текущей среды не выполнена: у репозитория отсутствует `git remote`, а GitHub CLI (`gh`) не установлен и не авторизован.

## Проверенные настройки

- Vite использует `base: './'`, поэтому production-ассеты совместимы с project GitHub Pages URL вида `https://<user>.github.io/rmz-kz/`.
- `index.html` использует относительные ссылки на manifest и entry module; абсолютные `/manifest.webmanifest` и `/src/main.ts` удалены.
- Manifest получил относительный `start_url`/`scope` и SVG-иконку.
- Service Worker регистрируется существующим кодом приложения через `./sw.js`, кэширует app shell, runtime-ассеты, поддерживает обновление версии кэша и offline fallback для навигации.
- Workflow выполняет build, Vitest, Playwright и deploy через GitHub Pages Actions на `master` или `main`.

## Команды проверки

В release-worktree нужно выполнить:

```powershell
npm ci
npm run build
npm test
```

Для локальной проверки production-сборки:

```powershell
npm run preview -- --host 127.0.0.1
```

Затем открыть preview URL, проверить отсутствие 404 у entry/manifest/SW и в DevTools выполнить Application → Service Workers → Offline, после первой загрузки обновить страницу.

## Точные шаги публикации

1. Создать пустой репозиторий GitHub с именем `rmz-kz` без автоматического README.
2. В этом worktree настроить remote:

   ```powershell
   git remote add origin https://github.com/<USERNAME>/rmz-kz.git
   git push -u origin release/rmz-kz
   ```

3. После review слить ветку `release/rmz-kz` в `main` (или переименовать её в `main`).
4. В GitHub открыть Settings → Pages и выбрать `GitHub Actions` как Build and deployment source.
5. Push в `main` запустит `.github/workflows/ci.yml`; URL будет `https://<USERNAME>.github.io/rmz-kz/`.

Если репозиторий уже создан, достаточно заменить `<USERNAME>` и выполнить `git remote add origin ...`, затем push. Для HTTPS GitHub потребует PAT; SSH remote также допустим.

## Ограничения

- В текущем окружении невозможно подтвердить существование GitHub-репозитория или получить URL без remote/учётных данных.
- Модели автомобилей и внешние ассеты намеренно не добавлялись: release-проверка не меняет `main.ts` и не принимает неподтверждённые лицензии.

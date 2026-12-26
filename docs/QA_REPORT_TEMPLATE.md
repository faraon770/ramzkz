# QA Report

**Build/commit:**
**Date (UTC):**
**Environment:** local / CI / production
**Status:** PASS / PASS WITH NOTES / FAIL

## Automated checks

| Check | Command | Result | Evidence |
|---|---|---|---|
| TypeScript/Vite build | `npm run build` |  |  |
| Unit tests | `npm test` |  |  |
| Playwright smoke | `npx playwright test --config=tests/playwright.config.ts` |  |  |

## Manual scenarios

- [ ] Menu loads
- [ ] Garage opens and car selection persists during navigation
- [ ] Drive scene renders
- [ ] Mobile layout checked
- [ ] Desktop layout checked
- [ ] Long-session check completed

## Defects and follow-up

| Severity | Scenario | Expected | Actual | Issue |
|---|---|---|---|---|

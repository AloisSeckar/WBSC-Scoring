# ARCHITECTURE.md

<!-- ↓↓↓ agentcreed ↓↓↓ -->

This file describes the project tech stack, structure and the coding conventions used. Rules for handling this file are defined in [AGENTS.md](./AGENTS.md).

<!-- ↑↑↑ agentcreed ↑↑↑ -->

## Overview

WBSC scoring creator: a TypeScript visualization tool for the WBSC baseball and softball scoring system, built on Nuxt. Runs on Netlify.

## Tech Stack

| Category      | Technology                                                      |
| ------------- | --------------------------------------------------------------- |
| Language      | TypeScript, Vue SFC                                             |
| Framework     | Nuxt 4.7.1, Vue 3.5.47                                          |
| Shared layer  | nuxt-ignis 0.6.2 (`extends` in `nuxt.config.ts`)                |
| UI            | Tailwind CSS (via nuxt-ignis `ui: 'tailwind'` preset)           |
| Content       | Nuxt Content (`content.config.ts`), Markdown pages              |
| i18n          | Nuxt i18n, `no_prefix` strategy, locales cs, en, it             |
| Testing       | Vitest 5.1.2, nuxt-spec 0.4.3, Playwright 1.65.2                |
| Linting       | ESLint flat config with `@nuxt/eslint`                          |
| Package mgr   | pnpm (`packageManager` field: pnpm@12.29.0)                     |
| Hosting / CI  | Netlify (`netlify.toml`), GitHub Actions (`.github/workflows/`) |
| Node          | `>=24` (`engines` in `package.json`)                            |

## Architecture

Nuxt app with four pages. Scoring logic lives in plain TypeScript utilities. Vue components and composables use those utilities.

```
pages/ (index, project, report, help)
   |
   +--> components/  --> composables/ (use*.ts)
   |                          |
   +--> utils/ (wbsc-*.ts: scoring logic, types, constants)
   |
content/<lang>/*.md (help, project, report)    i18n/locales/*.json
```

Routes `/help`, `/project` and `/report` are prerendered (`nitro.prerender` in `nuxt.config.ts`).

## Key Directories

- `app/` - application source (Nuxt `srcDir`)
- `app/pages/` - route pages
- `app/components/` - Vue components
- `app/composables/` - Nuxt composables
- `app/utils/` - WBSC scoring logic and types
- `app/plugins/` - Nuxt plugins (locale)
- `content/` - Markdown content per language (`cs`, `en`, `it`)
- `i18n/locales/` - UI translations
- `public/` - static assets and JSON action library
- `test/` - Vitest suites (`validations`, `actions`, `screenshots`) and shared helpers
- `.github/workflows/` - CI test verify and baseline update workflows
- `.agents/`, `.creed/` - agent instructions and AgentCreed files

## Entry Points

- Main: `app/app.vue`, config in `nuxt.config.ts`
- Pages: `app/pages/`
- Scoring logic: `app/utils/wbsc-processor.ts` (`processAction()`)
- Tests: `test/` (shared helpers in `test/vitestUtils.ts`)

## Conventions

- Utility files: kebab-case with `wbsc-` prefix (`app/utils/wbsc-eval.ts`).
- Composables: `use<Name>.ts` in camelCase.
- Components: PascalCase `.vue` files, domain widgets prefixed `WBSC`.
- Tests: `test/<suite>/<name>.test.ts`; validation tests named `check<Rule>.test.ts`.
- Content: one Markdown file per page per language under `content/<lang>/`.
- ESLint overrides in `eslint.config.mjs`: max 4 attributes per line (single-line), 3 (multi-line); closing bracket never on a new line.

## Development Workflow

- Visual regression baselines (`test/actions/__baseline__/`, `test/screenshots/__baseline__/`) are generated in a pinned Playwright container in CI and cannot be reliably verified locally (per [README.md](./README.md)).
- Test environment: `validations` uses the Nuxt environment; `actions` and `screenshots` use the Node environment. JUnit output goes to `test/<suite>/__current__/`.

## Quick Commands

| Action       | Command                 |
| ------------ | ----------------------- |
| Install      | `pnpm install`          |
| Dev          | `pnpm dev`              |
| Build        | `pnpm build`            |
| Generate     | `pnpm generate`         |
| Start        | `pnpm start`            |
| Test (all)   | `pnpm test`             |
| Test (one)   | `pnpm test-validations`, `pnpm test-actions`, `pnpm test-screenshots` |
| Update baselines | `pnpm test-update`  |
| Lint         | `pnpm eslint`           |

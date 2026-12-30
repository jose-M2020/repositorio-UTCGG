# Repositorio

## Project Overview

Repositorio Institucional de Proyectos Académicos: Laravel 13 + Inertia/React.

## Documentation (required)

When you **add, change, or remove** code that affects behavior — modules, business rules, permissions, flows, schemas, validations, statuses, limits, or user-facing features — you **must** update `docs/` in the **same change**.

| Change type | Update |
|-------------|--------|
| New module / entity with its own rules or lifecycle | Create `docs/business/NN-*.md` from `docs/_templates/module.md`; index in `docs/README.md` |
| Changed rule, validation, permission, status, or limit | Edit the matching module: rules + scenarios (stable IDs; never renumber) |
| Removed behavior | Remove or leave ID gaps per `docs/AGENTS.md`; move “not done yet” items to `docs/business/99-known-gaps.md` |
| Cross-module end-to-end journey | `docs/flows/` (not inside a business module) |
| Tables, FKs, enums | `docs/technical/database-schema.md` |
| Structure / style of docs themselves | Follow `docs/AGENTS.md` |

**Rules:** code is the source of truth; do not invent undocumented behavior; do not leave `docs/` stale after a behavioral change.

Index: [`docs/README.md`](docs/README.md) · Conventions: [`docs/AGENTS.md`](docs/AGENTS.md)

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React 19 + Vite |
| Styling | Tailwind CSS v4 + shadcn/ui |
| State | Zustand + TanStack Query |
| HTTP | Axios |
| Forms | Inertia forms + Laravel validation (Precognition) |
| Icons | lucide-react |
| Toast | Sonner |
| File Upload | react-dropzone |
| Testing | Vitest + Playwright |
| | @testing-library/react, @testing-library/dom, @testing-library/user-event, @testing-library/jest-dom |
| | MSW |

## Available Skills

Use these skills for detailed patterns on-demand:

### Generic Skills
| Skill | Description | URL |
|-------|-------------|------|
| `react-19` | No useMemo/useCallback, React Compiler | [SKILL.md](skills/react-19/SKILL.md) |
| `feature-based` | Domain features, core/, public APIs, isolation | [SKILL.md](skills/feature-based/SKILL.md) |
| `tailwind-4` | cn() utility, no var() in className | [SKILL.md](skills/tailwind-4/SKILL.md) |
| `zustand-5` | Persist, selectors, slices | [SKILL.md](skills/zustand-5/SKILL.md) |
| `vitest` | Unit testing, React Testing Library | [SKILL.md](skills/vitest/SKILL.md) |
| `playwright` | Page Object Model, MCP workflow, selectors | [SKILL.md](skills/playwright/SKILL.md) |
| `typescript` | Const types, flat interfaces, utility types | [SKILL.md](skills/typescript/SKILL.md) |
| `zod-4` | New API (z.email(), z.uuid()) | [SKILL.md](skills/zod-4/SKILL.md) |
| `commit` | Conventional commits | [SKILL.md](skills/commit/SKILL.md) |
| `ui` | UI patterns, component placement, forms | [SKILL.md](skills/ui/SKILL.md) |
| `web-design-guidelines` | UI/UX audits and component design standards | [SKILL.md](skills/web-design-guidelines/SKILL.md) |

### Auto-invoke Skills

When performing these actions, ALWAYS invoke the corresponding skill FIRST:

| Action | Skill |
|--------|-------|
| Writing React components | `react-19` |
| Structuring features / folders / imports | `feature-based` |
| Creating or extracting domain features | `feature-based` |
| Working with Tailwind classes | `tailwind-4` |
| Using Zustand stores | `zustand-5` |
| Writing Vitest tests | `vitest` |
| Writing React component tests | `vitest` |
| Testing hooks or utilities | `vitest` |
| Writing Playwright E2E tests | `playwright` |
| Writing TypeScript types/interfaces | `typescript` |
| Creating Zod schemas | `zod-4` |
| Creating a git commit | `commit` |
| Creating UI components | `ui` |
| Working with forms | `ui` |
| Reviewing UI, accessibility, or UX | `web-design-guidelines` |
| Designing or implementing data tables | `web-design-guidelines` |

---

## Commands

```bash
# Install dependencies
pnpm install

# Development
pnpm dev

# Build
pnpm build

# Lint
pnpm lint

# Tests
pnpm test          # Unit tests (watch mode)
pnpm test:run      # Run once
pnpm test:coverage # Coverage report
pnpm test:e2e      # E2E tests
pnpm test:e2e:ui   # E2E with UI mode
```

---

## Conventions

### Language
- **Non-visual code must be English** (values, keys, identifiers, query params, comments)
- **Display copy may be localized** (labels, placeholders, button text, aria-labels)
- Example: `{ value: "today", label: "Hoy" }` — never `{ value: "hoy", label: "Hoy" }`
- See `.cursor/rules/english-identifiers.mdc`

### Component Structure
- Follow container/presentational pattern when appropriate
- Use shadcn/ui base components, extend with composition
- Co-locate tests next to components
- **`resources/js/shared/components/ui/` is shadcn-only**: add primitives with `pnpm dlx shadcn@latest add <name>`. Never hand-write files there. Compose custom UI in `shared/components/form/` (or other non-`ui/` folders).

### Types (feature)
- **Endpoint contracts** (request/response payloads): `features/<feature>/types/api/` — one file per endpoint/resource group; barrel in `types/api/index.ts`. Do **not** dump them into `types/index.ts`.
- **Feature-only unions / UI types** (modes, wizard steps, tabs, derived statuses created only for that feature): `features/<feature>/types/`.
- **DB-backed / cross-feature enums** (mirror PHP enums used as columns or shared domains): `resources/js/shared/types/enums/`.
- Example layout:

```text
features/cohort-advance/types/
  index.ts              # CohortAdvanceMode, WizardStep, page options…
  api/
    cohortAdvance.ts    # preview/apply payload + response
    termImport.ts
    index.ts
```

### State Management
- Zustand for global UI state (theme, sidebar, modals)
- TanStack Query for all server state (CRUD operations)
- Avoid prop drilling beyond 2 levels

### API Layer
- Centralized Axios instance with interceptors
- Query/mutation hooks via TanStack Query
- Consistent error handling with toast notifications
- Type contracts for HTTP/Inertia endpoints live under `types/api/` (see Types above), not mixed with UI-only types

### Forms
- Validation rules and their messages live only in Laravel's Form Requests; don't repeat them in the frontend
- Simple forms: Inertia's `<Form>`, validated on submit
- Multi-step forms, or forms that validate in real time: Inertia's `useForm(data).withPrecognition(store())` and its `validate`, with `HandlePrecognitiveRequests` on the route. Example: `RepositoryCreateForm`
- Precognition doesn't run the controller: a rule the form must show early goes in the Form Request, not only in a service
- Zod only for data Laravel doesn't validate (e.g. a file parsed in the browser); it isn't installed until something needs it. No React Hook Form
- Reusable form components (FormField, FormInput, etc.)
- Field-level validation with inline errors

### Testing
- Vitest for unit and integration tests
- React Testing Library for component tests
- Playwright for E2E (critical user flows)
- MSW for mocking API requests

---

## Commit Guidelines

Follow conventional-commit style: `<type>[scope]: <description>`

**Types:** `feat`, `fix`, `docs`, `chore`, `perf`, `refactor`, `style`, `test`

**Scopes:** `auth`, `client`, `document`, `credit`, `ui`, `api`, etc.

Example: `feat[client]: add client search with filters`

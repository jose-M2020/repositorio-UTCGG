# Database seeders

Cómo poblar la BD por capas. **Código = fuente de verdad** bajo `database/seeders/`.

## Capas

| Capa | Carpeta | ¿Producción? | Contenido |
|------|---------|--------------|-----------|
| Foundation | `Foundation/` | Sí | Roles y permisos Spatie |
| Institution | `Institution/` | Opcional | Catálogos administrables (carreras, tipos de proyecto, niveles) |
| Demo | `Demo/` | **Nunca** | Periodos, plan TIC, usuarios, lifecycle, repos, asesores |

Orquestador: `Database\Seeders\DatabaseSeeder` (presets A/B/C comentables).

Usar siempre las clases en subcarpetas (`Foundation\`, `Institution\`, `Demo\…`); no hay wrappers en la raíz.

## Cuentas demo (password: `password`)

| Email | Rol / uso |
|-------|-----------|
| `admin@example.com` | Admin |
| `director@example.com` | Director |
| `director.tic@example.com` | Director de carrera TIC |
| `docente@example.com` | Docente / asesor |
| `alumno@example.com` | Cuenta fija de ejemplo: alumno activo term 1 (TIC, con ancla) |
| `{nombre}.fresh.<career>.<nn>@example.com` | Cohorte fresca (term 1); nombre Faker = slug del correo |
| `{nombre}.mid.<career>.<nn>@example.com` | Cursando (term 2–5 según perfil) |
| `{nombre}.boundary.<career>.<nn>@example.com` | Límite de etapa TSU (term 6 → `needs_decision`) |
| `{nombre}.leave.<career>.<nn>@example.com` | Baja temporal |
| `{nombre}.dropped.<career>.<nn>@example.com` | Baja |
| `{nombre}.graduated.<career>.<nn>@example.com` | Egreso de etapa |
| `{nombre}.titled.<career>.<nn>@example.com` | Titulado |
| `{nombre}.no-anchor.<career>.<nn>@example.com` | Sin `registerStudent` (cuentan en `without_anchor`) |

Identidad de alumnos bulk: `UserFactory::demoStudent()` (Faker `es_ES`, seed estable por escenario/carrera/índice; email alineado al nombre). Perfil: `StudentProfileFactory` (`forCareer`, `numbered`, `withoutAnchor`, `demoStudentNumber`). Los seeders solo orquestan cantidades/periodos y llaman `StudentLifecycle`. Cuenta fija: `UserFactory::fixedDemo()` → `alumno@example.com`.
| `teacher.available@…` / `full@…` / `unavailable@…` / `not-advisor@…` | Variantes de cupo / elegibilidad |

## Perfiles demo tipados (`Demo\Support\DemoProfiles`)

Perfiles declarativos en PHP tipado (enums + `readonly` DTOs), sin prompts ni flags interactivos (100 % determinístico para `migrate:fresh --seed`).

| Pieza | Rol |
|-------|-----|
| `DemoSeedProfile` | `small` / `medium` / `large` |
| `DemoCareerCode` | Códigos de carrera permitidos en demo |
| `DemoScenarioType` | Tipos de escenario (`fresh_cohort`, `titled`, …) + seeder asociado |
| `DemoScenarioDefinition` / `DemoProfileDefinition` | DTOs readonly del perfil |
| `DemoProfiles` | Catálogo de volúmenes (default: `large`) |

| Perfil | Carreras | Uso |
|--------|----------|-----|
| `small` | `TIC` | Volumen mínimo para CI / pruebas rápidas |
| `medium` | `TIC`, `G` | Desarrollo local diario |
| `large` *(default)* | `TIC`, `G`, `MM`, `ER` | Pruebas de Cohort Advance y Cohort Overview |

Cada escenario declara `type` (`DemoScenarioType`), `studentCount`, `entryPeriod`, `statusPeriod`, `term` / `terms`, `careers` opcional y `includeDefaultAccount`.

```bash
DEMO_SEED_PROFILE=medium php artisan migrate:fresh --seed
```

## Comandos listos

PowerShell / bash (desde la raíz del proyecto).

### Presets vía `DatabaseSeeder`

Edita `database/seeders/DatabaseSeeder.php` (descomenta el preset) y luego:

```bash
php artisan migrate:fresh --seed
```

```bash
php artisan db:seed
```

- **Preset A** — solo foundation (comentado por defecto).
- **Preset B** — foundation + catálogos institución (comentado por defecto).
- **Preset C** — foundation + institución + `DemoSuiteSeeder` (**activo por defecto**; no usar en prod).

### Foundation / Institution (individual)

```bash
php artisan db:seed --class="Database\Seeders\Foundation\PermissionsSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Institution\EducationLevelSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Institution\CareerSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Institution\ProjectTypeSeeder"
```

### Demo completo (tras catálogos)

```bash
php artisan db:seed --class="Database\Seeders\Demo\DemoSuiteSeeder"
```

### Demo — académico

```bash
php artisan db:seed --class="Database\Seeders\Demo\Academic\AcademicPeriodsSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Academic\DevelopmentCurriculumSeeder"
```

### Demo — usuarios

```bash
php artisan db:seed --class="Database\Seeders\Demo\Users\StaffAccountsSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Users\TeachersPoolSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Users\Students\StudentsSuiteSeeder"
```

### Demo — escenarios de alumno (lifecycle)

```bash
php artisan db:seed --class="Database\Seeders\Demo\Users\Students\FreshCohortSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Users\Students\MidProgressSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Users\Students\NearGraduationSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Users\Students\TemporaryLeaveSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Users\Students\DroppedSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Users\Students\GraduatedStageSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Users\Students\TitledSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Users\Students\WithoutAnchorSeeder"
```

### Demo — periodos de proyecto, repos, asesores

```bash
php artisan db:seed --class="Database\Seeders\Demo\Projects\ProjectPeriodDemoSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Projects\RepositoriesDemoSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Advisors\AcademicAdvisorCapacitySeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Advisors\BusinessAdvisorScenariosSeeder"
```

## Orden recomendado (si siembras a mano)

1. `Foundation\PermissionsSeeder`
2. `Institution\*` (niveles → carreras → tipos de proyecto)
3. `Demo\Academic\AcademicPeriodsSeeder`
4. `Demo\Academic\DevelopmentCurriculumSeeder`
5. `Demo\Users\StaffAccountsSeeder` → `TeachersPoolSeeder` → `Students\*`
6. `Demo\Projects\*` → `Demo\Advisors\*`

Los alumnos demo (salvo `WithoutAnchor`) pasan por `StudentLifecycle::registerStudent` (ancla + plan).

## Relacionado

- Glosario (ancla, avance de cohorte): [../business/01-glossary.md](../business/01-glossary.md)
- Flujo avance / calendario: [../flows/cohort-advance-and-calendar.md](../flows/cohort-advance-and-calendar.md)
- Lifecycle alumno: [../business/03-users-and-profiles.md](../business/03-users-and-profiles.md)

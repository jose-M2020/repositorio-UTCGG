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
| `alumno@example.com` | Alumno activo term 1 (con ancla) |
| `student.fresh.*` | Cohorte fresca (term 1) |
| `student.mid.*` | Cursando (term 3–4) |
| `student.boundary.*` | Límite de etapa TSU (term 6 → `needs_decision`) |
| `student.leave.01@…` | Baja temporal |
| `student.dropped.01@…` | Baja |
| `student.graduated.01@…` | Egreso de etapa |
| `student.titled.01@…` | Titulado |
| `student.no-anchor.*` | Sin `registerStudent` (cuentan en `without_anchor`) |
| `teacher.available@…` / `full@…` / `unavailable@…` / `not-advisor@…` | Variantes de cupo / elegibilidad |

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

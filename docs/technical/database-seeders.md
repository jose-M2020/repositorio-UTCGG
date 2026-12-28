# Database seeders

Cómo poblar la BD por capas. **Código = fuente de verdad** bajo `database/seeders/`.

## Capas

| Capa | Carpeta | ¿Producción? | Contenido |
|------|---------|--------------|-----------|
| Foundation | `Foundation/` | Sí | Roles y permisos Spatie |
| Institution | `Institution/` | Opcional | Catálogos administrables (carreras, tipos de proyecto, niveles) |
| Demo | `Demo/` | **Nunca** | Periodos, plan TIC, usuarios, lifecycle, proyectos, asesores |

Orquestador: `Database\Seeders\DatabaseSeeder` (presets A/B/C comentables).

Usar siempre las clases en subcarpetas (`Foundation\`, `Institution\`, `Demo\…`); no hay wrappers en la raíz.

## Cuentas demo (password: `password`)

| Email | Rol / uso |
|-------|-----------|
| `admin@example.com` | Admin |
| `director@example.com` | Director |
| `director.tic@example.com` | Director de carrera TIC |
| `docente@example.com` | Docente / asesor |
| `alumno@example.com` | Cuenta fija de ejemplo: alumno activo TIC de la generación en 3.º, titular de la primera Integradora completa |
| `docente.<career>@` / `docente.<career>.2@` / `director.<career>@example.com` | Dos docentes y un director de carrera por cada carrera demo distinta de TIC |
| `{nombre}.fresh.<career>.<nn>@example.com` | Generación nueva: admitida en 1.º del ingreso de septiembre siguiente al periodo de referencia; nombre Faker = slug del correo |
| `{nombre}.mid.<career>.<nn>@example.com` | Generación en 3.º (más sus atrasados, en 2.º) |
| `{nombre}.engineering.<career>.<nn>@example.com` | Generaciones en 9.º y 12.º (más sus atrasados, en 8.º u 11.º) |
| `{nombre}.boundary.<career>.<nn>@example.com` | Generación en 6.º, fin de TSU (→ `needs_decision` en el siguiente avance; más sus atrasados, en 5.º) |
| `{nombre}.leave.<career>.<nn>@example.com` | Baja temporal desde su 3.º (generación en 6.º) |
| `{nombre}.dropped.<career>.<nn>@example.com` | Baja en su 2.º (generación en 6.º) |
| `{nombre}.graduated.<career>.<nn>@example.com` | Egresó de TSU en su 6.º y no siguió (generación en 9.º) |
| `{nombre}.titled.<career>.<nn>@example.com` | Titulado de TSU en su 6.º (generación en 12.º) |
| `{nombre}.no-anchor.<career>.<nn>@example.com` | Sin `registerStudent` (cuentan en `without_anchor`) |

Identidad de alumnos bulk: `UserFactory::demoStudent()` (Faker `es_ES`, seed estable por escenario/carrera/índice; email alineado al nombre). Perfil: `StudentProfileFactory` (`forCareer`, `numbered`, `withoutAnchor`, `demoStudentNumber`). Los seeders solo orquestan cantidades/periodos y llaman `StudentLifecycle`. Cuenta fija: `UserFactory::fixedDemo()` → `alumno@example.com` (la crea `MidProgressSeeder`).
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

Cada escenario declara `type` (`DemoScenarioType`), `studentCount`, `term` / `terms` (cuatri de la generación en el periodo de referencia; de ahí sale su ingreso), `statusTerm` (cuatri en que ocurre la baja, el egreso o la titulación), `delayed` (alumnos extra de esa generación que van un cuatri atrás), `careers` opcional y `includeDefaultAccount`.

## Calendario del demo (`Demo\Support\DemoCalendar`)

Los alumnos ingresan solo en septiembre (`config('academic.default_entry_period_n')` = 3), una generación por año, y avanzan un cuatri por periodo escolar. Por eso cada generación va en 1.º, 4.º, 7.º y 10.º en sep–dic; en 2.º, 5.º, 8.º y 11.º en ene–abr; y en 3.º, 6.º, 9.º y 12.º en may–ago. Integradora (3.º y 9.º) y Estadía (6.º y 12.º) caen en may–ago.

Por eso el demo está "parado" en un **periodo de referencia** de may–ago, que se marca como el actual:

| Pieza | Valor por defecto | Qué es |
|-------|-------------------|--------|
| Periodo de referencia | `2026-2` (may–ago 2026), o `DEMO_REFERENCE_PERIOD` en `.env` | Periodo actual del demo; Integradora y Estadía abiertas |
| Periodo histórico | El mismo cuatrimestre del año anterior (`2025-2`) | Donde quedan los proyectos cerrados |
| Generaciones | 2025 en 3.º, 2024 en 6.º, 2023 en 9.º, 2022 en 12.º | Ingreso en septiembre de ese año |
| Generación nueva | 2026, admitida en 1.º de `2026-3` | Empieza cuando el avance de cohorte llega a sep–dic |

Cómo se construye (como pasaría en el panel): cada alumno se registra en 1.º de su ingreso (`StudentLifecycle::registerStudent`) y avanza un cuatri por periodo hasta el periodo histórico (`advanceTerm`, motivo avance de cohorte), donde se aplican las bajas, egresos y titulaciones. Ahí se crean y cierran los proyectos históricos. Después, `CohortAdvanceDemoSeeder` corre el avance de cohorte real (`AdvanceCohortTermService`, un periodo a la vez, "continuar" al final de etapa) hasta el periodo de referencia. A los atrasados se les excluye del último avance y se les confirma, como a los que reprueban (USR-13): misma generación, un cuatri atrás.

- **Cambiar el periodo:** `DEMO_REFERENCE_PERIOD=2027-2` en `.env` y `php artisan migrate:fresh --seed`. Debe ser un periodo de may–ago para que haya alumnos en 3.º, 6.º, 9.º y 12.º; con otro, el seed falla con un mensaje claro.
- **Llegar al siguiente periodo:** desde el panel, Avance de cohorte → periodo destino `2026-3`. La generación en 6.º pide decidir fin de TSU, y la generación 2026 ya está anclada en `2026-3`, así que se omite sola.
- **Ojo con el scheduler:** las fechas del periodo de referencia ya pasaron, así que `project-periods:sync-status` (diario, vía `schedule:work`) cerraría sus periodos de proyecto. No corras el scheduler local sobre estos datos.

## Slots de proyecto (`Demo\Support\DemoProjectSlot`)

Única fuente de las combinaciones tipo / nivel / cuatrimestre. De aquí salen los requisitos del plan demo (`DevelopmentCurriculumSeeder`), las inscripciones a periodos y los proyectos. Una combinación que no está aquí (p. ej. Estadía en 5º) no se puede definir.

| Slot | Tipo | Nivel | Cuatri |
|------|------|-------|--------|
| `IntegrativeTsu` | Integradora | TSU | 3 |
| `InternshipTsu` | Estadía | TSU | 6 |
| `IntegrativeEngineering` | Integradora | Ingeniería | 9 |
| `InternshipEngineering` | Estadía | Ingeniería | 12 |
| `Special` | Proyecto Especial | del perfil del alumno (o ninguno) | sin cuatri ni periodo |

Plan demo: TSU 1–6, Ingeniería 7–12.

## Periodos e inscripciones

- `ProjectPeriodDemoSeeder`: Integradora y Estadía para el periodo de referencia y el histórico, abiertos, con `enrollment_opens_at` y sin fecha de cierre de inscripción.
- `PeriodEnrollmentsDemoSeeder` (vía `PeriodEnrollmentService`, siempre alineado al plan) corre dos veces: con los alumnos en el periodo histórico inscribe ahí a los del cuatri del slot que necesitan los casos `closedPeriod`; tras el avance de cohorte inscribe en el periodo de referencia a todos los alumnos activos cuyo cuatri es el de un slot.
- `RepositoriesDemoSeeder` también corre dos veces: primero crea los casos `closedPeriod` en el periodo histórico y lo cierra; tras el avance de cohorte, el resto en el periodo de referencia.
- El caso "enlace vencido" envía la confirmación con fecha de hace 15 días: el enlace de 14 días ya venció y no cuenta para el límite de 3 correos diarios por destinatario.

## Proyectos demo (`DemoRepositoryDefinition`)

Se definen en `DemoProfiles` (`repositories:`), con cantidad por carrera. Se crean con los servicios del panel (`RepositoryCreator`, alta de miembros con sus guards, `AdvisorAssignmentService`, `AttachBusinessAdvisor`); si una regla falla, el seed falla. El contenido (título, descripción, palabras clave) sale de `RepositoryFactory::demo($seedKey)`, estable entre re-seeds.

| Campo | Qué define |
|-------|-----------|
| `slot` | Tipo, nivel y cuatri (`DemoProjectSlot`) |
| `count` | Cuántos por carrera |
| `careers` | Carreras (null = las del perfil) |
| `teamSize` | Alumnos en el equipo, titular incluido (solo Integradora) |
| `additionalCareer` | Carrera adicional + un miembro de ella (interdisciplinario) |
| `author` | `Lead` (el alumno) o `Teacher` (docente de la carrera, queda como responsable) |
| `withLead` | `false` solo en Proyecto Especial (lo crea personal, sin generación) |
| `academicAdvisor` | Asigna al asesor elegible con menos carga |
| `businessAdvisor` | `None`, `Pending`, `Confirmed` o `Expired` (enlace vencido) |
| `cover`, `publicFiles`, `privateFiles` | Portada y PDFs reales en el storage (`Demo/Assets`) |
| `public` | Requiere portada |
| `closedPeriod` | Usa el periodo histórico, que queda cerrado |

Atajo `DemoRepositoryDefinition::complete($slot, $count)`: equipo de 3 en Integradora, asesor académico, asesor empresarial confirmado en Estadía, portada, 2 archivos públicos y 1 privado, público. Las combinaciones imposibles lanzan error al definirlas (público sin portada, equipo en Estadía, sin alumno fuera de Proyecto Especial, etc.).

Casos de todos los perfiles (`DemoProfiles::repositories($scale)`; small y medium escala 1, large escala 3):

| Caso | Slot | Resultado en el panel |
|------|------|-----------------------|
| Completo | Integradora TSU, Estadía TSU, Integradora Ing., Estadía Ing., Especial | Público, checklist completo |
| Creado por docente | Integradora TSU, equipo de 2 | Privado; sin asesor ni portada; el docente es responsable |
| Asesor empresarial por confirmar | Estadía TSU | Privado; badge "Por confirmar" |
| Enlace vencido | Estadía TSU | Badge "Enlace vencido" |
| Sin asesor empresarial | Estadía TSU | Pendiente "Asesor empresarial" en el banner |
| Sin asesor empresarial, con portada | Estadía Ing. | Privado |
| Especial sin alumno | Especial | Creado por docente; sin generación |
| Histórico cerrado | Integradora TSU, periodo histórico (generación hoy en 6.º, cuando iba en 3.º) | Público; periodo cerrado |
| Interdisciplinario (solo large) | Integradora TSU TIC + miembro ER | ER en Carreras adicionales |

Si faltan alumnos libres para un caso, avisa y crea los que caben (nunca pone a un alumno en dos proyectos del mismo periodo). Requiere BD limpia: `php artisan migrate:fresh --seed`.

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
php artisan db:seed --class="Database\Seeders\Demo\Academic\CohortAdvanceDemoSeeder"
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
php artisan db:seed --class="Database\Seeders\Demo\Users\Students\EngineeringSeeder"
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

### Demo — periodos de proyecto, proyectos, asesores

```bash
php artisan db:seed --class="Database\Seeders\Demo\Projects\ProjectPeriodDemoSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Projects\PeriodEnrollmentsDemoSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Advisors\AcademicAdvisorCapacitySeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Advisors\BusinessAdvisorScenariosSeeder"
```

```bash
php artisan db:seed --class="Database\Seeders\Demo\Projects\RepositoriesDemoSeeder"
```

## Orden recomendado (si siembras a mano)

1. `Foundation\PermissionsSeeder`
2. `Institution\*` (niveles → carreras → tipos de proyecto)
3. `Demo\Academic\AcademicPeriodsSeeder`
4. `Demo\Academic\DevelopmentCurriculumSeeder`
5. `Demo\Users\StaffAccountsSeeder` → `TeachersPoolSeeder` → `Students\*`
6. `ProjectPeriodDemoSeeder` → `AcademicAdvisorCapacitySeeder` → `BusinessAdvisorScenariosSeeder` → `PeriodEnrollmentsDemoSeeder` (histórico) → `RepositoriesDemoSeeder` (histórico)
7. `Demo\Academic\CohortAdvanceDemoSeeder` → `PeriodEnrollmentsDemoSeeder` → `RepositoriesDemoSeeder`

Los alumnos demo (salvo `WithoutAnchor`) pasan por `StudentLifecycle::registerStudent` (ancla + plan) en 1.º de su ingreso. `DemoSuiteSeeder` ya sigue este orden.

## Relacionado

- Glosario (ancla, avance de cohorte): [../business/01-glossary.md](../business/01-glossary.md)
- Flujo avance / calendario: [../flows/cohort-advance-and-calendar.md](../flows/cohort-advance-and-calendar.md)
- Lifecycle alumno: [../business/03-users-and-profiles.md](../business/03-users-and-profiles.md)

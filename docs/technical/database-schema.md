# Esquema de base de datos

Estado actual del esquema (migraciones + modelos). Motor de tests: SQLite in-memory; desarrollo/producción según `.env`.

Convención de tablas de campos: **Notas** = tipo técnico / FK / constraints. **Propósito** = por qué existe el campo cuando el nombre no basta; vacío si es evidente (`name`, `email`, timestamps, etc.).

---

## Navegación


| Sección                                                                 | Contenido                                                  |
| ----------------------------------------------------------------------- | ---------------------------------------------------------- |
| [Diagrama de dominio](#diagrama-de-dominio)                             | Relaciones principales                                     |
| [Enums](#enums--valores-de-dominio)                                     | Valores de dominio                                         |
| [Usuarios y perfiles](#usuarios-y-perfiles)                             | `users`, perfiles, `career_assignments`                    |
| [Catálogos institucionales](#catálogos-institucionales)                 | Carreras, tipos de proyecto, niveles                       |
| [Plan académico](#plan-académico)                                       | Curricula, etapas, requisitos, avance del alumno           |
| [Periodos](#periodos)                                                   | Periodo escolar, temporada de proyecto, inscripción, cupos |
| [Proyectos](#proyectos)                                                 | Proyectos, miembros, carreras adicionales, archivos        |
| [Asesores académicos](#asesores-académicos)                             | Asignación docente ↔ proyecto                              |
| [Empresas y asesores empresariales](#empresas-y-asesores-empresariales) | Catálogo externo, afiliaciones, snapshot, ARCO, auditoría  |
| [Autorización (Spatie)](#autorización-spatie)                           | Roles y permisos                                           |
| [Infraestructura Laravel](#infraestructura-laravel)                     | Sesiones, colas, cache                                     |
| [Notas de integridad](#notas-de-integridad)                             | onDelete y reglas transversales                            |


---



## Diagrama de dominio

```text
addresses 1──N companies 1──N business_advisor_affiliations ── N:1 business_advisors
                │                         │                    │
                │                         │                    ├── 1──N business_advisor_privacy_requests
                │                         │                    └── 1──N business_advisor_audit_logs
                │                         └── 1──N repository_business_advisors (snapshot)
                └── 1──N repositories ── 1──N repository_business_advisors
                                   ├── N──N users (repository_user)
                                   ├── N──N careers (repository_careers: adicionales)
                                   ├── 1──N files
                                   └── 1──N repository_advisors ── N:1 users + project_periods

academic_periods 1──N project_periods
      │                    ├── 1──N project_period_participants
      │                    ├── 1──N advisor_period_capacities
      │                    └── 1──N repository_advisors
      └── anclas / ingreso en student_profiles, stage_records, term_changes

careers 1──N curricula 1──N curriculum_stages ── N:1 education_levels
                  └──1──N curriculum_requirements ── N:1 project_types

users 1──1 student_profiles | teacher_profiles | staff_profiles
  │              └── 1──N student_stage_records / student_term_changes
  ├── N──N roles / permissions (Spatie)
  └── 1──N career_assignments ── N:1 careers
```

---



## Enums / valores de dominio


| Campo                                                      | Valores                                                                                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `users.user_type`                                          | `academic`, `workforce`, `staff`                                                                                                |
| `users.status`                                             | `pending_activation`, `active`, `inactive`                                                                                      |
| `student_profiles.academic_status`                         | `active`, `temporary_leave`, `dropped`, `graduated`, `titled`                                                                   |
| `student_profiles.shift`                                   | `morning`, `afternoon`, `mixed`                                                                                                 |
| `teacher_profiles.academic_degree`                         | `bachelor`, `master`, `doctorate`, `other`                                                                                      |
| `teacher_profiles.contract_type`                           | `full_time`, `part_time`, `hourly`                                                                                              |
| `career_assignments.position`                              | `teacher`, `career_director`, `coordinator`                                                                                     |
| `academic_periods.status`                                  | `planned`, `current`, `closed`                                                                                                  |
| `student_stage_records.status`                             | `in_progress`, `graduated`, `titled`, `interrupted`                                                                             |
| `student_term_changes.reason`                              | `cohort_advance`, `confirm`, `manual`, `import`, `resume`, `career_change`                                                      |
| `project_periods.status`                                   | `draft`, `open`, `closed`                                                                                                       |
| `project_period_participants.status`                       | `enrolled`, `withdrawn`, `completed`                                                                                            |
| `repository_advisors.role`                                 | `primary`, `co_advisor`                                                                                                         |
| `repository_business_advisors.acceptance_status`           | `pending`, `confirmed`, `rejected`                                                                                              |
| `repository_business_advisors.confirmed_via`               | `email_link`, `academic_advisor`                                                                                                |
| `companies` / `business_advisors` / affiliations `.status` | `pending_review`, `verified`, `rejected`, `merged`, `inactive`                                                                  |
| `*.source` (catálogo)                                      | `user`, `legacy_import`                                                                                                         |
| `business_advisor_privacy_requests.type`                   | `access`, `rectification`, `cancellation`, `opposition`                                                                         |
| `business_advisor_privacy_requests.status`                 | `open`, `resolved`, `rejected`                                                                                                  |
| `business_advisor_audit_logs.action`                       | `attached`, `released`, `viewed_contact`, `verified`, `rejected`, `merged`, `exported`, `change_affiliation`, `privacy_request` |


Perfiles por `user_type`:


| `user_type` | Perfil             | Roles típicos                |
| ----------- | ------------------ | ---------------------------- |
| `academic`  | `student_profiles` | `student`                    |
| `workforce` | `teacher_profiles` | `teacher`, `career_director` |
| `staff`     | `staff_profiles`   | `admin`, `director`          |


---



## Usuarios y perfiles



### `users`

Cuenta de acceso al sistema (login, rol Spatie, estado de activación).


| Campo                       | Tipo                        | Notas                         | Propósito                                        |
| --------------------------- | --------------------------- | ----------------------------- | ------------------------------------------------ |
| `id`                        | bigint PK                   |                               |                                                  |
| `first_name` / `last_name`  | string                      |                               |                                                  |
| `second_last_name`          | string nullable             |                               |                                                  |
| `email`                     | string unique               |                               |                                                  |
| `user_type`                 | string(32) nullable         | ver enum                      | Decide qué perfil 1:1 se crea                    |
| `phone`                     | string(20) nullable         |                               |                                                  |
| `avatar_path`               | string nullable             |                               |                                                  |
| `last_login_at`             | timestamp nullable          |                               |                                                  |
| `must_change_password`      | bool default false          |                               | Obliga cambio tras activación / reset            |
| `preferences`               | json nullable               |                               | Preferencias de UI del usuario                   |
| `email_verified_at`         | timestamp nullable          |                               |                                                  |
| `password`                  | string nullable             | hashed; null hasta activación |                                                  |
| `status`                    | string(32) default `active` | ver enum                      | Acceso a la app (≠ `academic_status` del alumno) |
| `remember_token`            | string nullable             |                               |                                                  |
| `created_at` / `updated_at` | timestamps                  |                               |                                                  |
| `deleted_at`                | soft delete                 |                               |                                                  |


Índices: `user_type`, `status`, `(user_type, status)`.

---



### `student_profiles`

Datos académicos del alumno. Extiende `users` cuando `user_type = academic`.


| Campo                                | Tipo                           | Notas             | Propósito                                                                                                       |
| ------------------------------------ | ------------------------------ | ----------------- | --------------------------------------------------------------------------------------------------------------- |
| `id`                                 | bigint PK                      |                   |                                                                                                                 |
| `user_id`                            | FK → users unique              | cascadeOnDelete   |                                                                                                                 |
| `student_number`                     | string(20) nullable unique     |                   | Matrícula                                                                                                       |
| `career_id`                          | FK → careers                   | restrictOnDelete  |                                                                                                                 |
| `education_level_id`                 | FK → education_levels nullable | restrictOnDelete  | Nivel **actual** (lo mantiene el servicio según la etapa de `current_term`)                                     |
| `admission_year`                     | smallint nullable              |                   |                                                                                                                 |
| `generation`                         | string(9) nullable             | solo lectura      | Etiqueta autogenerada del ciclo (p. ej. `2018-2022`); fuente de verdad del ingreso = `entry_academic_period_id` |
| `current_term`                       | tinyint nullable               |                   | Cuatrimestre del plan en el que está (1…N); se congela si no está `active`                                      |
| `group`                              | string(10) nullable            |                   | Grupo escolar                                                                                                   |
| `shift`                              | string(16) nullable            | enum Shift        |                                                                                                                 |
| `academic_status`                    | string(32) default `active`    | ver enum          | Estado escolar (activo, baja, egresado…); distinto de `users.status`                                            |
| `admission_date` / `graduation_date` | date nullable                  |                   | `graduation_date` = resumen del último egreso de etapa                                                          |
| `curp`                               | string nullable                | encrypted at rest |                                                                                                                 |
| `curriculum_id`                      | FK → curricula nullable        | restrictOnDelete  | Plan de estudios que sigue el alumno (versión con la que ingresó / vigente)                                     |
| `entry_academic_period_id`           | FK → academic_periods nullable | restrictOnDelete  | Periodo escolar en el que **ingresó** al ciclo (inicio histórico; no cambia al retomar)                         |
| `term_academic_period_id`            | FK → academic_periods nullable | restrictOnDelete  | **Ancla**: periodo escolar para el que `current_term` está confirmado; base de la proyección al calendario      |
| `status_since_academic_period_id`    | FK → academic_periods nullable | restrictOnDelete  | Desde qué periodo escolar rige el `academic_status` actual                                                      |
| `created_at` / `updated_at`          | timestamps                     |                   |                                                                                                                 |


Índices: `(curriculum_id, current_term, academic_status)`, `entry_academic_period_id`, `term_academic_period_id`.

---



### `teacher_profiles`

Datos laborales/académicos del docente. Extiende `users` cuando `user_type = workforce`.


| Campo                                 | Tipo                       | Notas            | Propósito                                                     |
| ------------------------------------- | -------------------------- | ---------------- | ------------------------------------------------------------- |
| `id`                                  | bigint PK                  |                  |                                                               |
| `user_id`                             | FK → users unique          | cascadeOnDelete  |                                                               |
| `employee_number`                     | string(20) nullable unique |                  |                                                               |
| `primary_career_id`                   | FK → careers nullable      | restrictOnDelete | Carrera “casa” del docente (además de `career_assignments`)   |
| `department` / `specialty` / `office` | string nullable            |                  |                                                               |
| `academic_degree`                     | string(32) nullable        | ver enum         |                                                               |
| `contract_type`                       | string(32) nullable        | ver enum         |                                                               |
| `hired_at`                            | date nullable              |                  |                                                               |
| `public_bio`                          | text nullable              |                  |                                                               |
| `research_lines`                      | json nullable              |                  |                                                               |
| `orcid`                               | string(19) nullable        |                  |                                                               |
| `can_be_advisor`                      | bool default true          |                  | Si `false`, no entra al pool de asesores académicos elegibles |
| `created_at` / `updated_at`           | timestamps                 |                  |                                                               |


---



### `staff_profiles`

Datos de personal administrativo. Extiende `users` cuando `user_type = staff`.


| Campo                       | Tipo                       | Notas           | Propósito |
| --------------------------- | -------------------------- | --------------- | --------- |
| `id`                        | bigint PK                  |                 |           |
| `user_id`                   | FK → users unique          | cascadeOnDelete |           |
| `employee_number`           | string(20) nullable unique |                 |           |
| `job_title`                 | string                     | required        |           |
| `department` / `office`     | string nullable            |                 |           |
| `hired_at`                  | date nullable              |                 |           |
| `created_at` / `updated_at` | timestamps                 |                 |           |


---



### `career_assignments`

Vínculo temporal usuario ↔ carrera con un cargo (docente, director de carrera, coordinador). Define el alcance “career-scoped”.


| Campo                       | Tipo                | Notas                                   | Propósito                              |
| --------------------------- | ------------------- | --------------------------------------- | -------------------------------------- |
| `id`                        | bigint PK           |                                         |                                        |
| `user_id`                   | FK → users          | cascadeOnDelete                         |                                        |
| `career_id`                 | FK → careers        | restrictOnDelete                        |                                        |
| `position`                  | string(32)          | teacher / career_director / coordinator | Rol en esa carrera                     |
| `starts_at`                 | date                |                                         |                                        |
| `ends_at`                   | date nullable       | null (o futuro) = activa                | Cierre del vínculo sin borrar historia |
| `created_by`                | FK → users nullable | nullOnDelete                            |                                        |
| `created_at` / `updated_at` | timestamps          |                                         |                                        |


Índices: `(user_id, career_id, position)`, `(career_id, position, ends_at)`.

---



## Catálogos institucionales



### `careers`

Carreras ofrecidas por la institución (catálogo).


| Campo                       | Tipo                   | Notas | Propósito                          |
| --------------------------- | ---------------------- | ----- | ---------------------------------- |
| `id`                        | bigint PK              |       |                                    |
| `code`                      | string(20) unique      |       | Identificador estable en forms/API |
| `name`                      | string                 |       |                                    |
| `slug`                      | string unique          |       | URLs / home                        |
| `description`               | text nullable          |       |                                    |
| `image_path`                | string nullable        |       | Imagen de tarjeta en home          |
| `show_on_home`              | bool default false     |       | Si aparece en el landing           |
| `sort_order`                | unsigned int default 0 |       |                                    |
| `is_active`                 | bool default true      |       | Solo activas son seleccionables    |
| `created_at` / `updated_at` | timestamps             |       |                                    |


Índices: `(is_active, sort_order)`, `show_on_home`.

---



### `project_types`

Tipos de proyecto (integradora, estadía, especial) y flags de comportamiento.


| Campo                       | Tipo                   | Notas               | Propósito                                                   |
| --------------------------- | ---------------------- | ------------------- | ----------------------------------------------------------- |
| `id`                        | bigint PK              |                     |                                                             |
| `code`                      | string(40) unique      | p.ej. `integrative` |                                                             |
| `name` / `description`      | string / text nullable |                     |                                                             |
| `is_team_project`           | bool default false     |                     | En cobertura de periodo, demanda = # proyectos (no # inscritos) |
| `requires_term`             | bool default false     |                     | Se rige por el plan: inscripción fuera de plan exige motivo |
| `requires_internship_flow`  | bool default false     |                     | Marca flujo de estadía (poco enforcement hoy)               |
| `requires_business_advisor` | bool default false     |                     | Exige organización (empresa + asesor externo)               |
| `requires_academic_advisor` | bool default false     |                     | Exige temporada (`project_periods`) + asesor académico      |
| `has_open_team`             | bool default false     |                     | Equipo de cualquier carrera y cuatrimestre                  |
| `sort_order`                | unsigned int default 0 |                     |                                                             |
| `is_active`                 | bool default true      |                     |                                                             |
| `created_at` / `updated_at` | timestamps             |                     |                                                             |


---



### `education_levels`

Niveles educativos (TSU, Ingeniería, etc.).


| Campo                       | Tipo                   | Notas | Propósito |
| --------------------------- | ---------------------- | ----- | --------- |
| `id`                        | bigint PK              |       |           |
| `code`                      | string(20) unique      |       |           |
| `name`                      | string                 |       |           |
| `sort_order`                | unsigned int default 0 |       |           |
| `is_active`                 | bool default true      |       |           |
| `created_at` / `updated_at` | timestamps             |       |           |


---



## Plan académico

Una carrera = un ciclo continuo versionado en `curricula`, dividido en etapas por nivel. El alumno sigue un plan; su posición en el calendario se proyecta desde el ancla (`term_academic_period_id` + `current_term`).

### `curricula`

Versión del plan de estudios de una carrera (p. ej. “Plan 2022”).


| Campo                       | Tipo              | Notas                  | Propósito                                             |
| --------------------------- | ----------------- | ---------------------- | ----------------------------------------------------- |
| `id`                        | bigint PK         |                        |                                                       |
| `career_id`                 | FK → careers      | restrictOnDelete       |                                                       |
| `name`                      | string(60)        | unique con `career_id` | Etiqueta de la versión                                |
| `applies_from`              | date nullable     |                        | Primera fecha de ingreso a la que aplica esta versión |
| `is_active`                 | bool default true |                        |                                                       |
| `created_at` / `updated_at` | timestamps        |                        |                                                       |


Accessors: `total_terms`, `last_term_number` (suma/derivado de etapas; no se guardan).

---



### `curriculum_stages`

Tramo del plan que corresponde a un nivel (TSU, Ing…) y otorga su propio título.


| Campo                       | Tipo                  | Notas            | Propósito                                                             |
| --------------------------- | --------------------- | ---------------- | --------------------------------------------------------------------- |
| `id`                        | bigint PK             |                  |                                                                       |
| `curriculum_id`             | FK → curricula        | cascadeOnDelete  |                                                                       |
| `education_level_id`        | FK → education_levels | restrictOnDelete | Un nivel por plan                                                     |
| `position`                  | unsigned tinyint      | 1, 2…            | Orden de la etapa en el ciclo                                         |
| `first_term_number`         | unsigned tinyint      |                  | Primer cuatrimestre de esta etapa en numeración **continua** del plan |
| `total_terms`               | unsigned tinyint      | ≥ 1              | Duración de la etapa                                                  |
| `degree_title`              | string(160) nullable  |                  | Nombre del título/certificado que otorga                              |
| `created_at` / `updated_at` | timestamps            |                  |                                                                       |


Unique: `(curriculum_id, position)`, `(curriculum_id, education_level_id)`. Accessor: `last_term_number = first + total − 1`.

---



### `curriculum_requirements`

En qué cuatrimestre del plan toca cada tipo de proyecto (configurado por carrera/versión).
No hay FK a `curriculum_stages`: la etapa se deriva del rango (`first_term_number`…`last_term_number`). Borrar o acortar una etapa se bloquea si hay requisitos en el rango afectado (CUR-R10).


| Campo                       | Tipo                 | Notas             | Propósito                     |
| --------------------------- | -------------------- | ----------------- | ----------------------------- |
| `id`                        | bigint PK            |                   |                               |
| `curriculum_id`             | FK → curricula       | cascadeOnDelete   |                               |
| `project_type_id`           | FK → project_types   | restrictOnDelete  |                               |
| `term_number`               | unsigned tinyint     | 1…último del plan | Posición esperada en el ciclo |
| `is_mandatory`              | bool default true    |                   |                               |
| `notes`                     | string(255) nullable |                   |                               |
| `created_at` / `updated_at` | timestamps           |                   |                               |


Unique: `(curriculum_id, project_type_id, term_number)`.

---



### `student_stage_records`

Avance del alumno **por etapa** (egreso/titulación de TSU vs Ing, retomar después, etc.).


| Campo                          | Tipo                           | Notas            | Propósito                                     |
| ------------------------------ | ------------------------------ | ---------------- | --------------------------------------------- |
| `id`                           | bigint PK                      |                  |                                               |
| `student_profile_id`           | FK → student_profiles          | cascadeOnDelete  |                                               |
| `curriculum_stage_id`          | FK → curriculum_stages         | restrictOnDelete |                                               |
| `started_academic_period_id`   | FK → academic_periods nullable | restrictOnDelete | Periodo en que empezó esta etapa              |
| `status`                       | string(16)                     | ver enum         |                                               |
| `graduated_academic_period_id` | FK → academic_periods nullable | restrictOnDelete | Último periodo cursado de la etapa al egresar |
| `graduated_at` / `titled_at`   | date nullable                  |                  |                                               |
| `created_at` / `updated_at`    | timestamps                     |                  |                                               |


Unique: `(student_profile_id, curriculum_stage_id)`. A lo más un `in_progress` por alumno (regla de servicio).

---



### `student_term_changes`

Auditoría de cambios de cuatrimestre, plan o carrera (sin historial fila-por-cuatrimestre).


| Campo                                     | Tipo                      | Notas            | Propósito                                               |
| ----------------------------------------- | ------------------------- | ---------------- | ------------------------------------------------------- |
| `id`                                      | bigint PK                 |                  |                                                         |
| `student_profile_id`                      | FK → student_profiles     | cascadeOnDelete  |                                                         |
| `from_term` / `to_term`                   | unsigned tinyint nullable |                  |                                                         |
| `academic_period_id`                      | FK → academic_periods     | restrictOnDelete | Periodo **para el que** aplica el cambio                |
| `reason`                                  | string(32)                | ver enum         | Origen del cambio (cohorte, confirmación, import, etc.) |
| `from_curriculum_id` / `to_curriculum_id` | FK → curricula nullable   | restrictOnDelete | Solo si cambió el plan                                  |
| `note`                                    | string(255) nullable      |                  |                                                         |
| `changed_by`                              | FK → users nullable       | nullOnDelete     |                                                         |
| `created_at`                              | timestamp                 | sin `updated_at` |                                                         |


Índices: `(student_profile_id, created_at)`, `(academic_period_id, reason)`.

---



## Periodos

Dos capas: **periodo escolar** (calendario institucional con fechas) y **temporada de proyecto** (`project_periods`: “este tipo de proyecto, en este periodo escolar”).

### `academic_periods`

Calendario escolar global (no por carrera). Tres bloques por año: Ene–Abr, May–Ago, Sep–Dic.


| Campo                       | Tipo                         | Notas                               | Propósito                                                    |
| --------------------------- | ---------------------------- | ----------------------------------- | ------------------------------------------------------------ |
| `id`                        | bigint PK                    |                                     |                                                              |
| `code`                      | string(20) unique            | `{año}-{n}`: 1 / 2 / 3              | Identificador estable del cuatrimestre calendario            |
| `name`                      | string                       |                                     |                                                              |
| `sequence`                  | unsigned smallint unique     | inmutable al crear                  | Consecutivo global para proyectar “N cuatrimestres adelante” |
| `starts_at` / `ends_at`     | date                         | sin traslape; `ends_at > starts_at` |                                                              |
| `status`                    | string(16) default `planned` | a lo más un `current`               |                                                              |
| `created_at` / `updated_at` | timestamps                   |                                     |                                                              |


Índices: `(status)`, `(starts_at, ends_at)`.

---



### `project_periods`

Temporada operativa por tipo de proyecto dentro de un periodo escolar (`draft` → `open` → `closed`). Agrupa inscritos, cupos y asignaciones de asesores.


| Campo                                          | Tipo                       | Notas                                    | Propósito                                                                                    |
| ---------------------------------------------- | -------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------- |
| `id`                                           | bigint PK                  |                                          |                                                                                              |
| `project_type_id`                              | FK → project_types         | restrictOnDelete                         |                                                                                              |
| `academic_period_id`                           | FK → academic_periods      | restrictOnDelete; NOT NULL tras backfill | Enlace al calendario escolar                                                                 |
| `name`                                         | string nullable            |                                          | Alias opcional; la UI usa `display_name` = tipo · periodo escolar                            |
| `starts_at` / `ends_at`                        | date nullable              |                                          | Override de fechas del periodo escolar (p. ej. estadía que se extiende)                      |
| `enrollment_opens_at` / `enrollment_closes_at` | date nullable              |                                          | Ventana de inscripción (puede abrir antes del periodo); la apertura alimenta el sync de `status`; después del cierre no se inscriben alumnos (PER-R19) |
| `status`                                       | string(32) default `draft` |                                          | Controla si se puede inscribir / ligar proyectos                                                 |
| `advisor_default_capacity`                     | smallint nullable          |                                          | Cupo por defecto de asesores en esta temporada                                               |
| `created_by`                                   | FK → users nullable        | nullOnDelete                             |                                                                                              |
| `created_at` / `updated_at`                    | timestamps                 |                                          |                                                                                              |


Unique: `(academic_period_id, project_type_id)`.

---



### `project_period_participants`

Alumnos inscritos en una temporada (demanda para cobertura de asesores).


| Campo                       | Tipo                                  | Notas            | Propósito                                                                          |
| --------------------------- | ------------------------------------- | ---------------- | ---------------------------------------------------------------------------------- |
| `id`                        | bigint PK                             |                  |                                                                                    |
| `project_period_id`         | FK → project_periods                  | cascadeOnDelete  |                                                                                    |
| `user_id`                   | FK → users                            | cascadeOnDelete  |                                                                                    |
| `career_id`                 | FK → careers                          | restrictOnDelete | Snapshot de carrera al inscribir                                                   |
| `status`                    | string(32) default `enrolled`         |                  |                                                                                    |
| `term_number`               | unsigned tinyint nullable             |                  | Snapshot del cuatrimestre del alumno al inscribirse                                |
| `curriculum_requirement_id` | FK → curriculum_requirements nullable | restrictOnDelete | `null` = inscripción fuera de plan                                                 |
| `override_reason`           | string(500) nullable                  |                  | Motivo obligatorio cuando la inscripción no coincide con el plan / `requires_term` |
| `created_at` / `updated_at` | timestamps                            |                  |                                                                                    |


Unique: `(project_period_id, user_id)`. Índice: `(project_period_id, career_id, status)`.

---



### `advisor_period_capacities`

Tope y disponibilidad de un docente **en una temporada** (no global).


| Campo                       | Tipo                 | Notas                                     | Propósito              |
| --------------------------- | -------------------- | ----------------------------------------- | ---------------------- |
| `id`                        | bigint PK            |                                           |                        |
| `project_period_id`         | FK → project_periods | cascadeOnDelete                           |                        |
| `user_id`                   | FK → users           | cascadeOnDelete                           |                        |
| `max_projects`              | smallint nullable    | null = heredar default del periodo/config | Cupo personalizado     |
| `is_available`              | bool default true    | false → capacidad efectiva `0`            | Baja temporal del pool |
| `notes`                     | string(255) nullable |                                           |                        |
| `created_at` / `updated_at` | timestamps           |                                           |                        |


Unique: `(project_period_id, user_id)`.

**Capacidad efectiva:** si `is_available = false` → `0`; si no, `coalesce(max_projects, period.advisor_default_capacity, config('projects.default_advisor_capacity'))` (default config `5`).

**Carga:** conteo de `repository_advisors` activos (`released_at` null) para ese usuario + temporada.

---



## Proyectos



### `repositories`

Proyecto académico registrado (integradora, estadía, especial). Es la entidad central del producto.


| Campo                                         | Tipo                                  | Notas              | Propósito                                                        |
| --------------------------------------------- | ------------------------------------- | ------------------ | ---------------------------------------------------------------- |
| `id`                                          | bigint PK                             |                    |                                                                  |
| `title` / `slug` / `description` / `keywords` |                                       | `slug` = route key |                                                                  |
| `is_public`                                   | bool                                  |                    | Visible en catálogo open access                                  |
| `featured_at`                                 | timestamp nullable                    | index              | Cuándo se destacó en el inicio; null = no destacado (REP-R41)    |
| `career_id`                                   | FK → careers                          | restrictOnDelete   | Carrera **principal** del proyecto                               |
| `project_type_id`                             | FK → project_types                    | restrictOnDelete   |                                                                  |
| `education_level_id`                          | FK → education_levels nullable        | restrictOnDelete   | Snapshot del nivel al registrar; vacío si no hay alumno (REP-R25)|
| `project_period_id`                           | FK → project_periods nullable         | restrictOnDelete   | Temporada; null = legado / sin periodo                           |
| `lead_user_id`                                | FK → users nullable                   | nullOnDelete       | Alumno titular; vacío si se creó sin alumno (REP-R30)            |
| `academic_period_id`                          | FK → academic_periods nullable        | restrictOnDelete   | Debe coincidir con el de la temporada si hay `project_period_id` |
| `curriculum_requirement_id`                   | FK → curriculum_requirements nullable | restrictOnDelete   | Snapshot del requisito del plan; null = fuera de plan / legado   |
| `term_number`                                 | unsigned tinyint nullable             |                    | Cuatrimestre del plan al que corresponde el proyecto             |
| `company_id`                                  | FK → companies nullable               | nullOnDelete       | Empresa asociada (organización)                                  |
| `generation`                                  | string nullable                       |                    | Copia de la etiqueta del alumno; vacía sin alumno (REP-R25)      |
| `images`                                      | text nullable                         |                    |                                                                  |
| `created_by`                                  | string                                | legado string      | Identificador del creador (no FK)                                |
| `created_at` / `updated_at`                   | timestamps                            |                    |                                                                  |


Índices: `(academic_period_id, project_type_id)`, `curriculum_requirement_id`.

---



### `repository_careers`

Carreras **adicionales** en equipos interdisciplinarios (no duplica la principal).


| Campo                       | Tipo              | Notas                                        | Propósito                        |
| --------------------------- | ----------------- | -------------------------------------------- | -------------------------------- |
| `id`                        | bigint PK         |                                              |                                  |
| `repository_id`             | FK → repositories | cascadeOnDelete                              |                                  |
| `career_id`                 | FK → careers      | restrictOnDelete; ≠ `repositories.career_id` | Autoriza miembros de esa carrera |
| `created_at` / `updated_at` | timestamps        |                                              |                                  |


Unique: `(repository_id, career_id)`.

---



### `repository_user`

Miembros del proyecto (acceso de gestión).


| Campo                       | Tipo              | Notas   | Propósito |
| --------------------------- | ----------------- | ------- | --------- |
| `id`                        | bigint PK         |         |           |
| `user_id`                   | FK → users        | cascade |           |
| `repository_id`             | FK → repositories | cascade |           |
| `created_at` / `updated_at` | timestamps        |         |           |


Unique: `(user_id, repository_id)`.

---



### `files`

Archivos adjuntos a un proyecto (storage/S3).


| Campo                       | Tipo               | Notas      | Propósito                   |
| --------------------------- | ------------------ | ---------- | --------------------------- |
| `id`                        | bigint PK          |            |                             |
| `repository_id`             | FK → repositories  | cascade    |                             |
| `original_name`             | string             |            | Nombre que subió el usuario |
| `file_type`                 | string             |            |                             |
| `file_path`                 | string             | storage/S3 |                             |
| `is_public`                 | bool default false |            |                             |
| `created_at` / `updated_at` | timestamps         |            |                             |


---



## Asesores académicos

Docentes **usuarios** del sistema asignados a un proyecto dentro de una temporada. Distinto del asesor empresarial (persona externa).

### `repository_advisors`

Asignación activa si `released_at IS NULL` (no se borra historia: se libera).


| Campo                       | Tipo                         | Notas                | Propósito                                     |
| --------------------------- | ---------------------------- | -------------------- | --------------------------------------------- |
| `id`                        | bigint PK                    |                      |                                               |
| `repository_id`             | FK → repositories            | cascadeOnDelete      |                                               |
| `user_id`                   | FK → users                   | restrictOnDelete     | Docente asignado                              |
| `project_period_id`         | FK → project_periods         | restrictOnDelete     | Temporada de la asignación (cuenta para cupo) |
| `role`                      | string(32) default `primary` | primary / co_advisor |                                               |
| `assigned_by`               | FK → users nullable          | nullOnDelete         |                                               |
| `assigned_at`               | timestamp                    |                      |                                               |
| `released_at`               | timestamp nullable           | null = activo        | Liberación sin borrar fila                    |
| `override_reason`           | string(500) nullable         |                      | Motivo al asignar fuera de elegibilidad/cupo  |
| `created_at` / `updated_at` | timestamps                   |                      |                                               |


Índices: `(user_id, project_period_id, released_at)`, `(repository_id, role, released_at)`.

---



## Empresas y asesores empresariales

Catálogo reutilizable de empresas y personas externas. El proyecto guarda un **snapshot** al adjuntar; el catálogo puede cambiar después sin reescribir historia.

### `addresses`

Dirección reutilizable (hoy usada por `companies`).


| Campo                           | Tipo                   | Notas | Propósito                |
| ------------------------------- | ---------------------- | ----- | ------------------------ |
| `id`                            | bigint PK              |       |                          |
| `street_line` / `street_line_2` | string / nullable      |       |                          |
| `neighborhood`                  | string nullable        |       | Colonia                  |
| `city` / `state`                | string nullable        |       |                          |
| `postal_code`                   | string(12) nullable    |       |                          |
| `country`                       | string(2) default `MX` | ISO   |                          |
| `references`                    | string nullable        |       | Referencias de ubicación |
| `created_at` / `updated_at`     | timestamps             |       |                          |


Índices: `(city, state)`, `postal_code`.

---



### `companies`

Catálogo de empresas (verificación, merge, inactivación).


| Campo                                  | Tipo                                | Notas             | Propósito                              |
| -------------------------------------- | ----------------------------------- | ----------------- | -------------------------------------- |
| `id`                                   | bigint PK                           |                   |                                        |
| `name`                                 | string                              |                   |                                        |
| `name_normalized`                      | string nullable                     | indexed           | Clave de búsqueda / dedupe             |
| `rfc`                                  | string(13) nullable unique          |                   |                                        |
| `sector` / `phone` / `email` / `notes` |                                     |                   |                                        |
| `address_id`                           | FK → addresses nullable             | nullOnDelete      |                                        |
| `status`                               | string(32) default `pending_review` | ver enum catálogo | Ciclo de revisión del catálogo         |
| `source`                               | string(16) default `user`           |                   | Origen del alta                        |
| `merged_into_id`                       | FK → companies nullable             | nullOnDelete      | Tras un merge, apunta al sobreviviente |
| `created_by` / `verified_by`           | FK → users nullable                 | nullOnDelete      |                                        |
| `verified_at`                          | timestamp nullable                  |                   |                                        |
| `created_at` / `updated_at`            | timestamps                          |                   |                                        |


---



### `business_advisors`

Persona del catálogo **sin** datos de contacto (el contacto vive en la afiliación).


| Campo                        | Tipo                                | Notas        | Propósito         |
| ---------------------------- | ----------------------------------- | ------------ | ----------------- |
| `id`                         | bigint PK                           |              |                   |
| `first_name` / `last_name`   | string                              |              |                   |
| `second_last_name`           | string nullable                     |              |                   |
| `name_normalized`            | string                              | indexed      | Búsqueda / dedupe |
| `status`                     | string(32) default `pending_review` | ver enum     |                   |
| `source`                     | string(16) default `user`           |              |                   |
| `merged_into_id`             | FK → business_advisors nullable     | nullOnDelete |                   |
| `created_by` / `verified_by` | FK → users nullable                 | nullOnDelete |                   |
| `verified_at`                | timestamp nullable                  |              |                   |
| `created_at` / `updated_at`  | timestamps                          |              |                   |


---



### `business_advisor_affiliations`

Persona ↔ empresa en el tiempo. Vigente si `ends_at IS NULL`. Aquí vive el contacto laboral.


| Campo                        | Tipo                                | Notas                    | Propósito                             |
| ---------------------------- | ----------------------------------- | ------------------------ | ------------------------------------- |
| `id`                         | bigint PK                           |                          |                                       |
| `business_advisor_id`        | FK → business_advisors              | restrictOnDelete         |                                       |
| `company_id`                 | FK → companies                      | restrictOnDelete         |                                       |
| `job_title` / `department`   | string nullable                     |                          |                                       |
| `email` / `phone`            |                                     | email indexed            | Contacto de **esta** afiliación       |
| `starts_at` / `ends_at`      | date nullable                       | `ends_at` null = vigente | Historial de empleos sin borrar filas |
| `status`                     | string(32) default `pending_review` |                          |                                       |
| `source`                     | string(16) default `user`           |                          |                                       |
| `created_by` / `verified_by` | FK → users nullable                 | nullOnDelete             |                                       |
| `verified_at`                | timestamp nullable                  |                          |                                       |
| `created_at` / `updated_at`  | timestamps                          |                          |                                       |


---



### `repository_business_advisors`

Asignación del asesor externo al proyecto + **snapshot** histórico. Activo si `released_at IS NULL`.


| Campo                                                               | Tipo                         | Notas                         | Propósito                                                        |
| ------------------------------------------------------------------- | ---------------------------- | ----------------------------- | ---------------------------------------------------------------- |
| `id`                                                                | bigint PK                    |                               |                                                                  |
| `repository_id`                                                     | FK → repositories            | cascadeOnDelete               |                                                                  |
| `business_advisor_id`                                               | FK → business_advisors       | restrictOnDelete              |                                                                  |
| `business_advisor_affiliation_id`                                   | FK → affiliations nullable   | restrictOnDelete              | Afiliación usada al adjuntar                                     |
| `snapshot`                                                          | json                         |                               | Copia inmutable de nombre/contacto/empresa al momento del attach |
| `company_id`                                                        | FK → companies nullable      | nullOnDelete                  | Conveniencia / empresa primaria del assignment                   |
| `is_primary`                                                        | bool default true            |                               |                                                                  |
| `acceptance_status`                                                 | string(32) default `pending` |                               | Confirmación del externo                                         |
| `document_path`                                                     | string nullable              |                               | Evidencia en papel, si aplica                                    |
| `confirmation_token_hash`                                           | string(64) nullable          |                               | Hash del token del enlace firmado                                |
| `confirmation_sent_at` / `confirmation_expires_at` / `confirmed_at` | timestamp nullable           |                               |                                                                  |
| `confirmed_via`                                                     | string(32) nullable          | email_link / academic_advisor | Canal de confirmación                                            |
| `notes`                                                             | text nullable                |                               |                                                                  |
| `created_by`                                                        | FK → users nullable          | nullOnDelete                  |                                                                  |
| `assigned_at`                                                       | timestamp                    |                               |                                                                  |
| `released_at`                                                       | timestamp nullable           | null = activo                 |                                                                  |
| `created_at` / `updated_at`                                         | timestamps                   |                               |                                                                  |


`snapshot` típico: `first_name`, `last_name`, `second_last_name`, `company` `{id,name,rfc}`, `job_title`, `department`, `email`, `phone`, `captured_at`.

---



### `business_advisor_privacy_requests`

Solicitudes ARCO sobre un asesor del catálogo.


| Campo                       | Tipo                      | Notas                                              | Propósito              |
| --------------------------- | ------------------------- | -------------------------------------------------- | ---------------------- |
| `id`                        | bigint PK                 |                                                    |                        |
| `business_advisor_id`       | FK → business_advisors    | restrictOnDelete                                   |                        |
| `type`                      | string(16)                | access / rectification / cancellation / opposition | Tipo ARCO              |
| `message`                   | text nullable             |                                                    |                        |
| `status`                    | string(16) default `open` |                                                    |                        |
| `handled_by`                | FK → users nullable       | nullOnDelete                                       | Quién resolvió/rechazó |
| `handled_at`                | timestamp nullable        |                                                    |                        |
| `created_at` / `updated_at` | timestamps                |                                                    |                        |


---



### `business_advisor_audit_logs`

Bitácora de acciones sobre asesores empresariales (sin `updated_at`).


| Campo                 | Tipo                            | Notas                        | Propósito                       |
| --------------------- | ------------------------------- | ---------------------------- | ------------------------------- |
| `id`                  | bigint PK                       |                              |                                 |
| `user_id`             | FK → users nullable             | nullOnDelete                 | Quién hizo la acción            |
| `business_advisor_id` | FK → business_advisors nullable | nullOnDelete                 |                                 |
| `repository_id`       | FK → repositories nullable      | nullOnDelete                 | Contexto de proyecto, si aplica |
| `action`              | string(32)                      | ver enum audit               |                                 |
| `metadata`            | json nullable                   |                              | Detalle adicional de la acción  |
| `ip`                  | string(45) nullable             |                              |                                 |
| `created_at`          | timestamp                       | useCurrent; sin `updated_at` |                                 |


---



## Autorización (Spatie)


| Tabla                   | Rol                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------- |
| `permissions`           | `id`, `name`, `description` nullable, `guard_name`, timestamps; unique `(name, guard_name)` |
| `roles`                 | `id`, `name` (id técnico), `label` (UI), `guard_name`, `user_type` (`academic`/`workforce`/`staff`), timestamps; unique `(name, guard_name)` |
| `model_has_roles`       | pivot morph `model_id` + `model_type` + `role_id`                                           |
| `model_has_permissions` | pivot morph directo a permissions                                                           |
| `role_has_permissions`  | pivot role ↔ permission                                                                     |


Roles de sistema: `admin`, `director`, `career_director`, `teacher`, `student`.

Permisos relevantes (entre otros): `project_periods.*`, `advisors.*`, `academic_periods.manage`, `curricula.manage`, `terms.*`, `students.lifecycle*`, `academic_calendar.view`, `business_advisors.*`, `companies.*`.

Detalle de matriz: [02-roles-and-permissions.md](../business/02-roles-and-permissions.md).

---



## Infraestructura Laravel


| Tabla                                  | Uso                                                 |
| -------------------------------------- | --------------------------------------------------- |
| `password_reset_tokens`                | email PK, token, created_at                         |
| `sessions`                             | id, user_id, ip, user_agent, payload, last_activity |
| `cache` / `cache_locks`                | driver database                                     |
| `jobs` / `job_batches` / `failed_jobs` | colas                                               |


---



## Notas de integridad

- Catalog FKs (`career_id`, `project_type_id`, `education_level_id`, curricula/periodos escolares) usan **restrictOnDelete**.
- Pivots y archivos usan **cascadeOnDelete** con su proyecto/usuario.
- `companies.address_id`, `repositories.company_id` y `repository_business_advisors.company_id` usan **nullOnDelete**.
- Catálogo empresarial: FKs de assignment a persona/afiliación = **restrictOnDelete**; merge targets y `created_by`/`verified_by`/`handled_by` = **nullOnDelete**.
- Asesor académico (`repository_advisors`) ≠ asesor empresarial (`repository_business_advisors`).
- `repositories.project_period_id` nullable: proyectos previos a periodos quedan sin temporada.
- Soft deletes solo en `users`.
- `student_term_changes` y `business_advisor_audit_logs` no tienen `updated_at`.


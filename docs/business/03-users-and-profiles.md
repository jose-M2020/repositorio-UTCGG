# Usuarios, perfiles y activación

> Prefijo de IDs: `USR` · Estado: vigente

## Resumen

Alta, activación y perfiles de usuarios (`academic` / `workforce` / `staff`), más asignaciones de carrera.
No cubre matriz de permisos Spatie: ver [02-roles-and-permissions.md](02-roles-and-permissions.md).
No cubre elegibilidad como asesor académico: ver [07-academic-advisors.md](07-academic-advisors.md).

## Actores

| Actor | Qué hace aquí |
|-------|---------------|
| Administrador / director | Alta, edición, desactivación, enlace de contraseña; alcance amplio |
| Director de carrera | Alta/edición de usuarios de sus carreras; asigna teacher/student |
| Usuario nuevo | Activa cuenta estableciendo contraseña |

## Conceptos clave

| Término | Significado |
|---------|-------------|
| Perfil tipado | Un usuario tiene exactamente un perfil: `student_profiles`, `teacher_profiles` o `staff_profiles` |
| Asignación de carrera | Fila en `career_assignments` con `position` y vigencia (`ends_at`) |

## Reglas de negocio

| ID | Regla |
|----|-------|
| USR-R1 | Los roles asignados deben ser compatibles con `user_type` vía `roles.user_type` (ver [02](02-roles-and-permissions.md)). |
| USR-R2 | Carrera(s) obligatorias para `student`, `teacher` y `career_director`. |
| USR-R3 | Sin `users.career.any`, el gestor solo opera usuarios de carreras que dirige. |
| USR-R4 | Alta deja `password = null` y `status = pending_activation`; tras fijar contraseña pasa a `active`. |
| USR-R5 | Solo se puede alternar `active` ↔ `inactive` (no desde `pending_activation`). |
| USR-R6 | Middleware `EnsureUserIsActive` bloquea login/sesión de pendientes e inactivos. |
| USR-R7 | Asignación de carrera activa si `ends_at` es null o futuro. |
| USR-R8 | Un solo `career_director` activo por carrera. |
| USR-R9 | Asignar director de carrera sincroniza el rol Spatie `career_director`; al cerrar la última asignación se quita el rol. |
| USR-R10 | Docentes: multi-carrera; carreras omitidas en update se cierran (`ends_at`). Quien no puede elegir carrera (sin `users.career.any`) edita los demás datos: las carreras del usuario no cambian. |
| USR-R11 | Cambio `academic` → no academic marca estudiante `academic_status = graduated`. |
| USR-R12 | `teacher_profiles.can_be_advisor` (default `true`) controla elegibilidad como asesor académico y verificación BA como teacher. |
| USR-R13 | Alta de alumno con periodo de ingreso y plan aplicable ejecuta `StudentLifecycle::registerStudent` (generación, plan, etapa `in_progress`, ancla `term_academic_period_id`). |
| USR-R14 | `generation` y `education_level_id` del alumno los mantiene el servicio de ciclo de vida; no se editan manualmente en formularios. Editar a cualquier usuario desde Usuarios solo guarda los campos enviados; el resto de su perfil (alumno, docente o personal) no cambia. |
| USR-R15 | Si `academic_status` ≠ `active`, el cuatrimestre queda congelado (no avanza por cohorte hasta reanudar). |
| USR-R16 | Acciones de ciclo de vida (egreso de etapa, baja, reanudar) requieren `students.lifecycle` (carreras del gestor) o `students.lifecycle.any`. |
| USR-R17 | Fuente de verdad del ingreso = `entry_academic_period_id`; `generation` es solo etiqueta de ciclo. |
| USR-R18 | La posición académica viva es el ancla (`current_term` + `term_academic_period_id`). No se deduce el cuatrimestre actual a partir de generación + periodo escolar institucional. Alumnos de la misma generación pueden tener anclas distintas (p. ej. reprobados con `confirm` vs bloque con `advance`). |
| USR-R19 | El índice de usuarios es una sola tabla con segmento por `user_type` (`all` / `academic` / `workforce` / `staff`). Columnas propias del perfil solo aparecen en su segmento: académico → `academic_status`, `generation`, `current_term`; laboral → `can_be_advisor`. La columna Rol (listado) y el campo Rol (alta) se muestran solo si hay más de un rol compatible/asignable; si hay uno solo (p. ej. académico → `student`) se oculta y en el alta se envía oculto. `users.status` (cuenta) ≠ `academic_status`. |
| USR-R20 | El detalle (`users.show`) usa header de identidad fijo + pestañas por `user_type` (`?tab=` en inglés: `summary`, `trajectory`, `projects`, `account`, `careers`, `advising`). Académico: Resumen / Trayectoria / Proyectos / Cuenta. Workforce: Resumen / Carreras y cargos / Asesorías / Cuenta. Staff: Resumen / Cuenta. Tab inválido → `summary`. Acciones de ciclo de vida viven en el menú Acciones del header (dialog con periodo visible), no en una card inferior. |

## Ciclo de vida

```mermaid
stateDiagram-v2
  [*] --> pending_activation: crear usuario
  pending_activation --> active: establecer contraseña por correo
  active --> inactive: desactivar
  inactive --> active: reactivar
```

## Flujos

### Alta y activación

```mermaid
sequenceDiagram
  participant Admin as Gestor
  participant Sys as Sistema
  participant User as Usuario

  Admin->>Sys: Crear usuario (tipo + roles + carrera)
  Sys->>Sys: password=null, status=pending_activation
  Sys->>User: Correo de activación
  User->>Sys: Establece contraseña
  Sys->>Sys: status=active
  User->>Sys: Login
```

## Escenarios

| ID | Actor | Situación | Resultado esperado | Regla |
|----|-------|-----------|--------------------|-------|
| USR-01 | Director con `users.create` | Da de alta alumno: `user_type = academic`, rol `student`, carrera TIC activa | Usuario creado con `password = null`, `status = pending_activation`, perfil `student_profiles` y carrera TIC; se dispara correo de activación | USR-R2 |
| USR-02 | Director | Da de alta director de carrera: `workforce` + rol `career_director` + assignment `position = career_director` en TIC (sin otro director activo) | Usuario creado; rol Spatie `career_director` sincronizado; assignment activa en TIC | USR-R9 |
| USR-03 | Director | Intenta crear un segundo `career_director` activo en la misma carrera TIC | Alta/asignación rechazada; sigue un solo director activo | USR-R8 |
| USR-04 | Usuario en `pending_activation` | Intenta iniciar sesión con email correcto antes de fijar contraseña | Login bloqueado; mensaje flash; no obtiene sesión autenticada | USR-R6 |
| USR-05 | Gestor con `users.password-link` | Solicita reenvío del enlace de activación/contraseña para un usuario pendiente | Se reenvía el correo de enlace; el usuario sigue en `pending_activation` hasta usarlo | USR-R4 |
| USR-06 | Gestor | Intenta pasar un usuario de `pending_activation` a `inactive` con el toggle de estado | Operación rechazada; solo se permite alternar `active` ↔ `inactive` | USR-R5 |
| USR-07 | Gestor con `users.career.any` | Actualiza docente omitiendo una de sus dos carreras activas (TIC y ER → solo TIC) | La assignment de ER se cierra con `ends_at`; TIC permanece activa | USR-R10 |
| USR-08 | Gestor | Cambia `user_type` de un alumno de `academic` a `workforce` | Perfil estudiante queda con `academic_status = graduated`; se crea perfil workforce según el alta | USR-R11 |
| USR-09 | Director | Alta de docente con `can_be_advisor = false`, o acción “Dejar de ser asesor” sobre un docente activo | `teacher_profiles.can_be_advisor` queda en `false`; no se le pueden asignar proyectos nuevos como asesor | USR-R12 |
| USR-10 | Director con `students.lifecycle` | Egresa etapa de alumno activo en TIC | `student_stage_records` pasa a `graduated`; `academic_status = graduated`; `current_term` no cambia | USR-R15 |
| USR-11 | Director | Reanuda alumno egresado de etapa TSU con etapa de ingeniería pendiente | `academic_status = active`; `current_term` = primer cuatrimestre de la siguiente etapa; un solo `in_progress` en `student_stage_records` | USR-R16 |
| USR-12 | Director | Alta alumno con periodo de ingreso `2025-3` y plan aplicable | `entry_academic_period_id` = ese periodo; `generation` autogenerada; ancla inicial con `term_academic_period_id` = ingreso y `current_term` de arranque | USR-R13, USR-R17 |
| USR-13 | Director | Misma generación de ingreso: el bloque hizo `advance` a cua. 3 / periodo P+1; dos reprobados hicieron `confirm` | Los dos irregulares quedan con el mismo `entry_academic_period_id` / etiqueta de generación, `current_term` sin +1 y `term_academic_period_id` = P+1; el bloque tiene `current_term` +1 | USR-R18 |
| USR-14 | Gestor con `users.index` | Abre el listado con `user_type=academic` | Solo usuarios `academic`; el payload incluye `academic_status`, `generation` y `current_term` del perfil | USR-R19 |
| USR-15 | Gestor con `users.index` | Abre el listado con `user_type=workforce` | Solo usuarios `workforce`; el payload incluye `can_be_advisor` del perfil docente | USR-R19 |
| USR-16 | Gestor con `users.index` | Abre el detalle de un alumno | Ve header + pestañas Resumen, Trayectoria, Proyectos, Cuenta; `?tab=advising` cae a Resumen | USR-R20 |
| USR-17 | Gestor con `users.index` | Abre el detalle de un docente | Ve pestañas Resumen, Carreras y cargos, Asesorías, Cuenta | USR-R20 |
| USR-18 | Gestor con `users.edit` | Edita a un alumno, docente o personal | El formulario trae teléfono, matrícula, número de empleado o puesto según el tipo, y los guarda; una matrícula o número de empleado repetido se rechaza, igual que en el alta | USR-R14 |
| USR-19 | Director de TIC sin `users.career.any` | Edita el nombre de un docente de TIC y MM | Se guarda el nombre; las dos carreras siguen activas | USR-R10 |

## Referencias

- Código: `app/Services/Users/UserProvisioningService.php`, `app/Services/Users/UserShow/` (presenter + read models del detalle), `app/Services/Academic/StudentLifecycle.php`, `app/Support/UserRoles.php`
- Tablas: `users`, `student_profiles`, `student_stage_records`, `student_term_changes`, `teacher_profiles`, `staff_profiles`, `career_assignments` ([database-schema](../technical/database-schema.md))
- Permisos: `users.*`, `users.assign.{role}`, `users.career.any`, `users.password-link`
- Relacionados: [02-roles-and-permissions.md](02-roles-and-permissions.md), [04-catalogs.md](04-catalogs.md), [flows/cohort-advance-and-calendar.md](../flows/cohort-advance-and-calendar.md#generación-vs-ancla)

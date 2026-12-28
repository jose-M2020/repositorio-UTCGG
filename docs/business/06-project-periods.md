# Periodos de proyecto

> Prefijo de IDs: `PER` · Estado: vigente

## Resumen

Ventanas (`project_periods`) por tipo de proyecto que agrupan inscritos y proyectos para la temporada académica.
No cubre asignación/cupo de asesores académicos: ver [07-academic-advisors.md](07-academic-advisors.md).
Flujo institucional de punta a punta: [flows/academic-advisor-assignment.md](../flows/academic-advisor-assignment.md).

## Actores

| Actor | Qué hace aquí |
|-------|---------------|
| Director | CRUD de periodos, abrir/cerrar, inscribir |
| Director de carrera | Consulta (`index`/`show`) acotada a sus carreras; asignaciones/cupos en [07](07-academic-advisors.md) |
| Alumno | Se asocia a un periodo al crear proyecto que lo exige; puede figurar como inscrito |

## Conceptos clave

| Término | Significado |
|---------|-------------|
| Demanda (cobertura) | Si `is_team_project`: # proyectos; si no: # alumnos inscritos |

## Reglas de negocio

| ID | Regla |
|----|-------|
| PER-R1 | Solo existen periodos para tipos con `requires_academic_advisor`. |
| PER-R2 | Estados: `draft` → `open` → `closed`. |
| PER-R3 | Abrir exige al menos un alumno inscrito. |
| PER-R4 | No se inscribe en periodo `closed`. |
| PER-R5 | No se borra el periodo si ya hay proyectos o asignaciones. |
| PER-R6 | Inscripción solo de usuarios académicos con carrera en su perfil. |
| PER-R7 | Un alumno no puede estar en dos periodos `open` del mismo tipo de proyecto a la vez. |
| PER-R8 | Crear/actualizar proyecto con tipo que exige asesor académico requiere `period_id` de periodo `open` del mismo tipo. |
| PER-R9 | Alta de periodo exige `academic_period_id`; como mucho un periodo por pareja (`academic_period_id`, `project_type_id`). |
| PER-R10 | `display_name` = `{project_type.name} · {academic_period.name}`; si falta `name` almacenado, se usa ese texto. |
| PER-R11 | `effective_starts_at` / `effective_ends_at` = `starts_at`/`ends_at` del periodo o, si son null, del periodo escolar enlazado. |
| PER-R12 | El comando `project-periods:sync-status` (diario 00:05) pasa `draft`→`open` desde `enrollment_opens_at` y `open`→`closed` el día siguiente a `effective_ends_at`. El fin de la inscripción no cierra el periodo. No abre periodos sin `enrollment_opens_at` ni revierte cierres manuales. |
| PER-R13 | Inscribir exige `student_profiles.academic_status = active`. |
| PER-R14 | Si el plan del alumno define el mismo `project_type` en `current_term`, la inscripción guarda `curriculum_requirement_id` y `term_number`. |
| PER-R15 | Si existe requisito del tipo pero en otro cuatrimestre, o falta requisito con `requires_term`, hace falta `override_reason` (máx. 500). |
| PER-R16 | Si el tipo no tiene requisito en el plan y `requires_term = false`, la inscripción es libre (sin requisito ni override). |
| PER-R17 | El preview de inscripción masiva solo lista alumnos `academic_status = active` que aún no están `enrolled` en ese periodo; con `plan_aligned=true` exige requisito del `project_type` del periodo en su `current_term`. |
| PER-R18 | El periodo escolar (`academic_period_id`) no puede cambiar si ya hay proyectos en el periodo de proyecto. |
| PER-R19 | Después de `enrollment_closes_at` no se inscriben más alumnos (ese día todavía se puede). Los ya inscritos no cambian; mover la fecha vuelve a permitirlo y sin fecha no hay límite. |

## Ciclo de vida

```mermaid
stateDiagram-v2
  [*] --> draft: crear
  draft --> open: abrir (≥1 inscrito)
  open --> closed: cerrar
  draft --> [*]: borrar si no hay proyectos/asignaciones
  closed --> [*]: borrar si no hay proyectos/asignaciones
```

## Flujos

### Apertura de periodo

1. Gestor crea periodo en `draft` para un tipo con `requires_academic_advisor`, enlazado a un `academic_period`.
2. Inscribe al menos un alumno.
3. Abre el periodo (`open`).
4. Alumnos crean proyectos ligados al periodo (sin asignación automática de docente).

### Inscripción masiva (sin CSV)

1. Gestor abre el dialog de inscripción del periodo y elige cómo armar la lista.
2. Por nombre: busca alumnos (`users.search`, rol `student`) y agrega varios.
3. Por grupo: filtra por carrera / cuatrimestre / generación opcional y, si aplica, solo quienes cursan el proyecto en su cuatrimestre actual; el preview pagina candidatos y el gestor quita la marca de las exclusiones.
4. Envía `user_ids[]` (y `override_reason` compartido si hace falta por PER-R15).
5. El servicio crea filas `project_period_participants` en lote.

## Escenarios

| ID | Actor | Situación | Resultado esperado | Regla |
|----|-------|-----------|--------------------|-------|
| PER-01 | Director | Periodo `draft` de integradora **sin** filas en `project_period_participants`; intenta abrirlo | Apertura rechazada; el periodo sigue en `draft` | PER-R3 |
| PER-02 | Director | Periodo `draft` con ≥1 alumno inscrito; lo abre | Estado pasa a `open`; ya se pueden ligar proyectos y asignar asesores | PER-R2 |
| PER-03 | Alumno de TIC | Ya está inscrito en integradora `open` A; intenta inscribirse en otra integradora `open` B | Segunda inscripción rechazada | PER-R7 |
| PER-04 | Alumno | Ya inscrito en integradora `open`; se inscribe en estadía `open` (otro `project_type`) | Inscripción a estadía aceptada (el bloqueo es por mismo tipo) | PER-R7 |
| PER-05 | Alumno | Crea proyecto `integrative` sin elegir periodo, o eligiendo uno `closed` | Validación del proyecto falla en `period_id` | PER-R8 |
| PER-06 | Director | Periodo `closed` que ya tiene proyectos ligados; intenta borrarlo | Borrado rechazado | PER-R5 |
| PER-07 | Director | Periodo `draft` sin proyectos ni asignaciones de asesores; lo borra | Periodo eliminado | PER-R5 |
| PER-08 | Gestor | Intenta inscribir a un alumno en un periodo ya `closed` | Inscripción rechazada | PER-R4 |
| PER-09 | Director | Alumno activo en cua. 6 con requisito de integradora en cua. 6; inscribe en periodo integradora | Fila participante con `curriculum_requirement_id` y sin `override_reason` | PER-R14 |
| PER-10 | Director | Mismo alumno en cua. 5 (requisito en cua. 6) sin motivo de excepción | Inscripción rechazada | PER-R15 |
| PER-11 | Director | Alumno con `academic_status != active` | Inscripción rechazada | PER-R13 |
| PER-12 | Director | Preview con alumno ya `enrolled` en el mismo periodo | Ese alumno no aparece en `data` del preview | PER-R17 |
| PER-13 | Director | Preview con `plan_aligned=true`; un alumno alineado (requisito en `current_term`) y otro con requisito en otro cua. | Solo el alineado aparece; `plan_aligned=true` en la fila | PER-R17 |
| PER-14 | Director | Store con varios `user_ids` alineados al plan | Se crean tantas filas `enrolled` como IDs enviados | PER-R14 |
| PER-15 | Sistema | Periodo `open` con inscripción terminada, pero sin llegar a su fecha de fin | Sigue `open`; se cierra al día siguiente de su fin | PER-R12 |
| PER-16 | Director | Cambia el periodo escolar de un periodo con proyectos | Rechazado; los demás campos sí se pueden editar | PER-R18 |
| PER-17 | Director | Inscribe a un alumno al día siguiente de `enrollment_closes_at` | Rechazado, con la fecha en el mensaje; al mover la fecha se acepta | PER-R19 |

## Referencias

- Código: `app/Http/Controllers/ProjectPeriodController.php`, `ProjectPeriodParticipantController`, `PeriodEnrollmentService`, `PlanEnrollmentResolver`, `academic:backfill-project-periods`, `project-periods:sync-status`
- Tablas: `project_periods`, `project_period_participants` ([database-schema](../technical/database-schema.md))
- Permisos: `project_periods.*`
- Relacionados: [04-catalogs.md](04-catalogs.md), [05-repositories.md](05-repositories.md), [07-academic-advisors.md](07-academic-advisors.md)

# Avance de cohorte, generación de temporadas e importación

Recorrido operativo que cruza periodos escolares, plan de estudios, alumnos y periodos de proyecto.

## Actores

- **Director** (`terms.advance.any`, `terms.import`, `academic_calendar.view`): todas las carreras.
- **Director de carrera** (`terms.advance`, `academic_calendar.view`): carreras asignadas vía `career_assignments`.

## Flujo A — Avance de cohorte

1. Elegir **periodo escolar destino** y modo `advance` o `confirm`.
2. **Vista previa** (`preview=1`): lista alumnos activos con ancla; omite sin ancla (conteo aparte).
3. Modo `advance`: incrementa `current_term` y actualiza `term_academic_period_id`; en último cuatrimestre de etapa exige decisión `continue` o `graduate_stage`.
4. Modo `confirm`: actualiza solo la ancla (`term_academic_period_id`) sin cambiar cuatrimestre; registra `student_term_changes.reason = confirm`.
5. **Confirmar** ejecuta en transacción síncrona.

Rutas: `academic/cohort-advance` (GET/POST).

## Flujo B — Generar temporadas de proyecto (§9.4)

Para un `academic_period`, el servicio proyecta alumnos por tipo (`TermProjection`) y `firstOrCreate` en `project_periods` con `status = draft`, omitiendo `special_project` y tipos sin demanda.

- HTTP: `POST academic-periods/{id}/generate-project-periods` (permiso `academic_periods.manage`).
- CLI: `php artisan academic:generate-project-periods {id|code}`.

## Flujo C — Import CSV (§9.5)

Columnas: `student_number`, `current_term`, `academic_period_code`, `academic_status` opcional (`active` | `temporary_leave` | `dropped`).

- Máximo 5000 filas; vista previa sin persistir; `reason = import` en cambios de cuatrimestre.
- Rechaza egresados/titulados y saltos de etapa inválidos.
- Descarga de rechazos en CSV.

Rutas: `academic/term-import/*`.

## Calendario

Dos presentaciones del mismo dominio (no apodos A/B):

- **Línea de tiempo institucional:** `GET /academic/calendar` y JSON `GET /api/academic/calendar` (`academic.calendar.institutional-timeline`) con `from_sequence`, `to_sequence`, filtros opcionales de carrera y nivel. Cuadrícula periodo × carrera con demanda proyectada.
- **Plan de la carrera:** `GET /careers/{career}/curriculum?start_academic_period_id=&start_term=` (`academic.calendar.career-curriculum-timeline`) proyecta cada cuatrimestre del plan sobre periodos escolares desde un ancla.

Ver proyección en `App\Services\Academic\TermProjection`.

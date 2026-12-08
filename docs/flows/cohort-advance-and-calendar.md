# Avance de cohorte, generación de temporadas e importación

Recorrido operativo que cruza periodos escolares, plan de estudios, alumnos y periodos de proyecto.

En este flujo se usan términos técnicos (**ancla**, `advance`, `confirm`); el significado en lenguaje de negocio está en el [glosario](../business/01-glossary.md). Resumen:

| Término en código / docs | A qué nos referimos |
|--------------------------|---------------------|
| **Ancla** | El alumno está en el cuatrimestre *X* del plan, confirmado para el periodo escolar *Y*. |
| Modo **`advance`** | **Pasaron** al siguiente cuatrimestre del plan (+1) y el ancla apunta al periodo destino. |
| Modo **`confirm`** | **Siguen** en el mismo cuatrimestre del plan; solo se actualiza el periodo escolar del ancla. |
| **Import CSV** | Misma información (cuatrimestre + periodo), puesta **alumno por alumno** desde archivo; no es el +1 masivo. |

## UI del panel

Una sola pantalla: **Avance de cohorte** (`GET /academic/cohort-advance`).

- Pestaña **Por cohorte** — avance masivo (`terms.advance` / `terms.advance.any`) como **wizard de 3 pasos**: Configurar → Revisar alumnos → Confirmar y aplicar, más pantalla de resultado.
- Pestaña **Por archivo (CSV)** — importación (`terms.import`), en `?tab=import`.
- Copy de UI en lenguaje de negocio; “ancla” queda para docs/código.
- Layout del wizard: cabecera con modo, stepper en tarjeta, configurar en bloques 8/4 con resumen sticky y CTA, revisar con tabla (filtro de estado en columna), confirmar con resumen + tarjeta de ejecución (checkbox de confirmación).
- El paso Revisar usa la `DataTable` compartida (desktop, filtro de estado en columna) y lista de cards (mobile, search + select de estado) con la misma selección; alumnos sin ancla se muestran como aviso, no como KPI.
- Datos locales de prueba (cohortes con/sin ancla, límite de etapa, etc.): [../technical/database-seeders.md](../technical/database-seeders.md).
- `?step=1|2|3` sincroniza el wizard; sin preview vigente no se entra a pasos 2/3.

## Actores

- **Director** (`terms.advance.any`, `terms.import`, `academic_calendar.view`): todas las carreras.
- **Director de carrera** (`terms.advance`, `academic_calendar.view`): carreras asignadas vía `career_assignments`.

## Flujo A — Avance de cohorte

Operación **masiva** al abrir (o alinear) un periodo escolar: no marca “quién aprobó” uno a uno; aplica a activos con ancla (filtro opcional de carreras), con exclusión opcional en la UI.

1. **Configurar:** periodo escolar destino, modo `advance` o `confirm`, carreras opcionales y **generaciones de ingreso** opcionales. El filtro de ingreso usa `entry_academic_period_id` (fuente de verdad); `generation` solo se muestra como etiqueta. Las opciones del select son periodos de ingreso que **existen** en alumnos activos del alcance (no se inventan rangos).
2. **Revisar** (`preview=1`): lista alumnos activos **con ancla** (columnas: alumno, carrera, cuatrimestre, acción, límite, estado); omite sin ancla (conteo aparte). El usuario desmarca excluidos y resuelve `needs_decision` en límite de etapa. Cada fila incluye `career_code` / `career_name` además de `career_id`.
3. **Confirmar** y **aplicar** (`preview=0`) con `excluded_student_ids[]` y `stage_boundary_decisions`.
4. Modo `advance` (**pasaron al siguiente**): incrementa `current_term` y actualiza `term_academic_period_id` al destino; en último cuatrimestre de etapa exige decisión `continue` o `graduate_stage`.
5. Modo `confirm` (**siguen en el mismo cuatrimestre**): actualiza solo el ancla (`term_academic_period_id`) sin cambiar `current_term`; registra `student_term_changes.reason = confirm`.
6. **Apply recalcula** desde la BD con los mismos parámetros (no hay `preview_token` ni snapshot). Cada alumno corre en su propia transacción + `lockForUpdate`; fallos parciales se reportan en `errors[]` / flash `cohortResult`.

Rutas: `academic/cohort-advance` (GET/POST). Permisos: `terms.advance` / `terms.advance.any` (POST); GET también admite `terms.import` para abrir la pestaña CSV.

Ejemplo: alumno en cua. 4 anclado a Ene–Abr 2025; periodo destino Sep–Dic 2025:

- `advance` → cua. **5**, ancla Sep–Dic 2025.
- `confirm` → cua. **4**, ancla Sep–Dic 2025.

## Flujo B — Generar temporadas de proyecto (§9.4)

Para un `academic_period`, el servicio proyecta alumnos por tipo (`TermProjection`) y `firstOrCreate` en `project_periods` con `status = draft`, omitiendo `special_project` y tipos sin demanda.

- HTTP: `POST academic-periods/{id}/generate-project-periods` (permiso `academic_periods.manage`).
- CLI: `php artisan academic:generate-project-periods {id|code}`.

## Flujo C — Import CSV (§9.5)

Misma familia de datos que el avance de cohorte (posición del alumno en el plan + calendario), pero **por archivo**, no +1 masivo: cada fila fija el cuatrimestre y el periodo que correspondan (carga inicial, correcciones, excepciones).

Columnas: `student_number`, `current_term`, `academic_period_code`, `academic_status` opcional (`active` | `temporary_leave` | `dropped`).

- Máximo 5000 filas; vista previa sin persistir; `reason = import` en cambios de cuatrimestre.
- Rechaza egresados/titulados y saltos de etapa inválidos.
- Descarga de rechazos en CSV.
- Desde el wizard de cohorte se pueden exportar excluidos con estas columnas para tratarlos aquí.

Rutas API: `academic/term-import/preview|apply|rejections`. Entrada de UI: pestaña CSV en `academic/cohort-advance?tab=import`. Permiso: `terms.import`.

## Calendario

Dos presentaciones del mismo dominio (no apodos A/B):

- **Línea de tiempo institucional:** `GET /academic/calendar` y JSON `GET /api/academic/calendar` (`academic.calendar.institutional-timeline`) con `from_sequence`, `to_sequence`, filtros opcionales de carrera y nivel. Cuadrícula periodo × carrera con demanda proyectada.
- **Plan de la carrera:** `GET /careers/{career}/curriculum?start_academic_period_id=&start_term=` (`academic.calendar.career-curriculum-timeline`) proyecta cada cuatrimestre del plan sobre periodos escolares desde un ancla (dónde está el alumno o el punto de partida elegido).

Ver proyección en `App\Services\Academic\TermProjection`.

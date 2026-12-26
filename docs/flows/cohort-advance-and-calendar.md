# Avance de cohorte, generación de temporadas e importación

Recorrido operativo que cruza periodos escolares, plan de estudios, alumnos y periodos de proyecto.

En este flujo se usan términos técnicos (**ancla**, `advance`, `confirm`); el significado en lenguaje de negocio está en el [glosario](../business/01-glossary.md). Resumen:

| Término en código / docs | A qué nos referimos |
|--------------------------|---------------------|
| **Ancla** | El alumno está en el cuatrimestre *X* del plan, confirmado para el periodo escolar *Y*. |
| Modo **`advance`** | **Pasaron** al siguiente cuatrimestre del plan (+1) y el ancla apunta al periodo destino. |
| Modo **`confirm`** | **Siguen** en el mismo cuatrimestre del plan; solo se actualiza el periodo escolar del ancla. |
| **Import CSV** | Misma información (cuatrimestre + periodo), puesta **alumno por alumno** desde archivo; no es el +1 masivo. |

## Generación vs ancla

### Por qué existe el ancla

El calendario institucional (`academic_periods`) avanza igual para toda la escuela. El **cuatrimestre del plan** (`current_term`) solo sube cuando el alumno **sí** avanzó académicamente.

Si el sistema dedujera el cuatri solo con “generación de ingreso + periodo escolar de hoy”, mentiría sobre reprobados, rezagos y retornos: les asignaría el cuatri de sus compañeros aunque sigan cursando uno anterior.

Por eso la posición viva es el **ancla** (`current_term` + `term_academic_period_id`):

- dice en qué cuatri del plan está **este** alumno;
- dice para qué periodo escolar esa posición está confirmada;
- alimenta proyección a calendario e inscripción a periodos de proyecto.

La **generación** (`generation` / filtro por `entry_academic_period_id`) responde “¿con quién ingresó?”, no “¿en qué cuatri va hoy?”.

### Cuándo cuatri y periodo de la generación no coinciden

En el camino feliz (nadie se rezaga), al avanzar de periodo con `advance` el ancla suele quedar alineada con el eslabón siguiente de esa generación (cua. N en periodo P → cua. N+1 en periodo P+1).

Deja de coincidir cuando el alumno es **irregular** respecto al bloque:

| Caso | Qué ocurre con el ancla | Operación típica |
|------|-------------------------|------------------|
| Reprobó / no pasó (p. ej. 2 de la gen.) | Mismo `current_term`; el periodo escolar nuevo sí corre | Excluir del `advance` del bloque; luego `confirm` (o CSV) |
| Bloque sí avanzó | `current_term + 1` + periodo destino | `advance` masivo al **siguiente** periodo del ancla |
| Baja / retorno / corrección puntual | Posición explícita (puede no ser el slot “esperado” de la gen.) | Lifecycle / CSV |
| Carga inicial o excepción | Cuatri + periodo indicados fila a fila | CSV |

Ejemplo: generación con ingreso en `2025-3` como cua. 1. La mayoría está en cua. 2 anclada a `2026-1` y pasa a cua. 3 en `2026-2` (`advance`). Dos que no pasaron se excluyen y con `confirm` quedan en **cua. 2 anclada a `2026-2`**: misma etiqueta de generación, distinta posición. Clases y proyectos los siguen por **su** ancla, no por el cuatri “esperado” de la etiqueta `2025-2028`.

### Qué no hace el avance masivo (y por qué existe “Periodo destino”)

- **Solo avanza al periodo inmediato siguiente (`anchor.sequence + 1`):** el avance masivo no permite atrasar el ancla ni saltar 2 o más periodos en un solo paso. Si un alumno en `2026-1` saltara directo a `2026-3` con `+1` cuatrimestre, quedaría desfasado respecto a su generación; si la escuela olvidó correr un periodo, se corre `2026-2` y luego `2026-3` (respetando límites de etapa e irregulares de cada ciclo), o se ajusta directo por **CSV**.
- **Por qué existe “Periodo destino”:** no significa “súmale +1 periodo a lo que tenga cada alumno”, sino el **siguiente slot tras el periodo actual del alcance** (ancla mínima / grupo más atrasado). Eso garantiza **idempotencia** (si lo corres dos veces para `2026-2`, quienes ya están en `2026-2` se omiten) y permite operar de forma segura cuando una carrera/generación ya avanzó y otra aún no.
- **Periodo actual vs destino en la Vista previa:** el **periodo actual** es el ancla del alcance (happy path: todos alineados). Si hay mezcla, el destino se toma del grupo más atrasado y la UI nombra las **carrera(s) y/o generación(es)** de ese grupo; el resto se omite hasta su siguiente periodo. Sin generaciones (o sin anclas) en el alcance, no se inventa destino: cards en “—” y “Revisar alumnos” deshabilitado.
- **Todas las generaciones comparten el mismo periodo escolar institucional:** el calendario corre igual para toda la escuela. Lo que varía entre generaciones o irregulares es su ancla y `current_term` (1.º, 4.º, 7.º…), no la fecha del catálogo.

### Casos reales en el avance de cohorte

| Situación | Qué pasa en el sistema | Cómo se opera |
|-----------|------------------------|---------------|
| **Avance normal de todas las generaciones** | Todos están en `2026-1`; se abre `2026-2`. | Un `advance` a `2026-2`: cada alumno sube `+1` cuatrimestre (1→2, 4→5, 7→8) y su ancla queda en `2026-2`. |
| **Una carrera ya avanzó ayer y hoy corre el director general** | TIC ya está en `2026-2`; el resto sigue en `2026-1`. | Al correr `advance` a `2026-2` para todas las carreras, los de `2026-1` avanzan y los de TIC se omiten solos (`skip_destination_not_forward`); **no** pasan a `2026-3`. |
| **2 alumnos reprobaron / no pasaron** | El bloque avanza de cuatrimestre; los 2 siguen en el mismo cuatri pero en el periodo nuevo. | En Revisar se excluyen los 2 del `advance`; después se corre `confirm` a `2026-2` solo para ellos (o se ajustan por CSV). |
| **Se olvidó correr un periodo (atraso de 2 periodos)** | Todos siguen anclados en `2026-1` pero ya empieza `2026-3`. | Se corre primero `2026-2` (resolviendo límites de etapa y reprobados de ese ciclo) y luego `2026-3`. Intentar saltar directo a `2026-3` omite filas con `skip_destination_gap`. |
| **Reingreso tras baja o corrección puntual de cuatrimestre** | El alumno necesita fijar un cuatrimestre/periodo específico que no es `+1`. | Ciclo de vida del alumno (`resume`) o **Por archivo (CSV)**. |

Reglas de perfil relacionadas: [USR-R13](../business/03-users-and-profiles.md) … [USR-R18](../business/03-users-and-profiles.md).

## UI del panel

Dos pantallas bajo **Avance de cohorte**:

- **Estado de cohortes** (`GET /academic/cohort-advance`): vista principal que compara los alumnos activos contra el periodo escolar vigente de hoy (por fecha `starts_at <= hoy <= ends_at`, o fallback al periodo `current`). Agrupa **Por carrera**, **Por generación** o **Carrera y generación**, muestra cuatrimestres, periodo actual del grupo y estado (`Al día`, `Pendiente de avance`, `Parcial`, `Atrasado (2+ periodos)`, `Sin periodo asignado`) con desglose rápido para grupos mixtos y accesos directos a ejecutar el avance pre-filtrado o abrir CSV.
- **Ejecutar avance** (`GET /academic/cohort-advance/run`):
  - Pestaña **Por cohorte** — avance masivo (`terms.advance` / `terms.advance.any`) como **wizard de 3 pasos**: Configurar → Revisar alumnos → Confirmar y aplicar, más pantalla de resultado. Acepta `?career_id=&entry_period_id=` para pre-filtrar desde el hub.
  - Pestaña **Por archivo (CSV)** — importación (`terms.import`), en `/academic/cohort-advance/run?tab=import`.
- Copy de UI en lenguaje de negocio; “ancla” queda para docs/código.
- Layout del wizard: cabecera con modo, stepper en tarjeta, configurar en bloques 8/4 con resumen sticky (cards periodo actual → destino; `Alert` si el alcance está mezclado, nombrando carrera/generación) y CTA, revisar con tabla (filtro de estado en columna), confirmar con resumen + tarjeta de ejecución (checkbox de confirmación).
- El paso Revisar usa la `DataTable` compartida (desktop, filtro de estado en columna) y lista de cards (mobile, search + select de estado) con la misma selección; el estado de sesión del wizard (paso, modo, alcance, preview, `rowSelection`, decisiones de etapa) vive en el store Zustand del feature (`store/` slices); helpers de URL/payload van en `utils/`; el panel orquesta Inertia y catálogos del servidor; alumnos sin ancla se muestran como aviso, no como KPI.
- Datos locales de prueba (cohortes con/sin ancla, límite de etapa, etc.): [../technical/database-seeders.md](../technical/database-seeders.md).
- `?step=1|2|3` sincroniza el wizard; sin preview vigente no se entra a pasos 2/3.

## Actores

- **Director** (`terms.advance.any`, `terms.import`, `academic_calendar.view`): todas las carreras.
- **Director de carrera** (`terms.advance`, `academic_calendar.view`): carreras asignadas vía `career_assignments`.

## Flujo A — Avance de cohorte

Operación **masiva** al abrir (o alinear) un periodo escolar: no marca “quién aprobó” uno a uno; aplica a activos con ancla (filtro opcional de carreras), con exclusión opcional en la UI.

1. **Configurar:** alcance (carreras + generaciones de ingreso) → periodo escolar destino → modo `advance` o `confirm`. El filtro de ingreso usa `entry_academic_period_id` (fuente de verdad); `generation` solo se muestra como etiqueta. Las opciones de ingreso son periodos que **existen** en alumnos activos del alcance. El listado de **periodo destino** solo ofrece el periodo inmediato siguiente (`min_anchor_sequence + 1`) del alcance; no se permite atrasar, repetir ni saltar 2 o más periodos.
2. **Revisar** (`preview=1`): lista alumnos activos **con ancla** (columnas: alumno, generación, carrera, cuatrimestre, etapa, estado). El servicio ordena `rows` por estado (`needs_decision` → `will_update` → `skipped`, luego nombre) para que una paginación futura no mezcle prioridades. Omite sin ancla (conteo aparte). Si el destino no es posterior al ancla del alumno → `skip_destination_not_forward`; si salta más de un periodo → `skip_destination_gap`. El usuario desmarca excluidos y resuelve `needs_decision` **en la fila** (select en Etapa / card móvil; filtro Fin de etapa / En curso); un `Alert` solo avisa el conteo. Cada fila incluye `generation`, `stage_name` / `stage_code` (p. ej. “Fin de TSU”) y `career_code` / `career_name`.
3. **Confirmar** y **aplicar** (`preview=0`) con `excluded_student_ids[]` y `stage_boundary_decisions`.
4. Modo `advance` (**pasaron al siguiente**): incrementa `current_term` y actualiza `term_academic_period_id` al destino; en último cuatrimestre de etapa exige decisión `continue` o `graduate_stage`.
5. Modo `confirm` (**siguen en el mismo cuatrimestre**): actualiza solo el ancla (`term_academic_period_id`) sin cambiar `current_term`; registra `student_term_changes.reason = confirm`. El destino debe ser un periodo **posterior** al ancla actual.
6. **Apply recalcula** desde la BD con los mismos parámetros (no hay `preview_token` ni snapshot). Cada alumno corre en su propia transacción + `lockForUpdate`; fallos parciales se reportan en `errors[]` / flash `cohortResult`.

Rutas: `academic/cohort-advance` (GET/POST). Permisos: `terms.advance` / `terms.advance.any` (POST); GET también admite `terms.import` para abrir la pestaña CSV.

Ejemplo: alumno en cua. 4 anclado a Ene–Abr 2025; periodo destino Sep–Dic 2025:

- `advance` → cua. **5**, ancla Sep–Dic 2025.
- `confirm` → cua. **4**, ancla Sep–Dic 2025.

## Flujo B — Generar temporadas de proyecto (§9.4)

Para un `academic_period`, el servicio proyecta alumnos por tipo (`TermProjection`) y `firstOrCreate` en `project_periods` con `status = draft`, solo para tipos con `requires_academic_advisor` y `requires_term` que tengan demanda. El calendario usa los mismos tipos; ninguno se excluye por su código.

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

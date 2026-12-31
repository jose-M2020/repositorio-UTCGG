# Glosario

Términos usados en **dos o más** módulos. Términos de un solo módulo van en su sección "Conceptos clave".

| Término | Significado |
|---------|-------------|
| **Proyecto** | Trabajo académico registrado en el sistema (integradora, estadía, proyecto especial). En el código y la base de datos se llama `repository` (`repositories`). |
| **Repositorio** | La plataforma completa, Repositorio digital, que reúne los proyectos. En la interfaz no se usa para nombrar un proyecto. |
| **Miembro** | Usuario en la pivot `repository_user` con acceso de gestión al proyecto. |
| **Catálogo institucional** | Carreras, tipos de proyecto y niveles educativos activos. |
| **Periodo escolar** | Ventana del calendario institucional (`academic_periods`) con fechas reales y `sequence` (ej. Sep–Dic 2025). |
| **Cuatrimestre del plan (`current_term`)** | Número del plan de estudios en el que está el alumno (1…N): “está en 4.º cuatrimestre”, no el nombre del periodo escolar. |
| **Generación (etiqueta)** | Etiqueta de ciclo de ingreso (p. ej. `2025-2028`) en `student_profiles.generation`. Es **informativa**; la fuente de verdad del ingreso es `entry_academic_period_id`. No fija por sí sola el cuatrimestre actual ni el ancla. |
| **Ancla (term anchor)** | Posición **individual** del alumno hoy: el par `current_term` + `term_academic_period_id`. En prosa: “está en el cuatrimestre X **confirmado para** el periodo escolar Y”. Motivo: el calendario institucional avanza para todos, pero no todos avanzan de cuatrimestre (reprobados, rezagos, retornos). Por eso el sistema **no** deduce el cuatri desde “generación + periodo actual”. Base de la proyección al calendario e inscripción a periodos de proyecto. Detalle y casos: [flows/cohort-advance-and-calendar.md](../flows/cohort-advance-and-calendar.md#generación-vs-ancla). |
| **Confirmar ancla** | Actualizar solo el periodo escolar del ancla (`term_academic_period_id`) **sin** subir el cuatrimestre del plan. Caso típico: el alumno **sigue en el mismo** cuatrimestre (repitió o no avanzó) pero ya corrió un periodo escolar nuevo; queda desalineado respecto a compañeros de su misma generación de ingreso. |
| **Avance de cohorte** | Operación masiva: para alumnos activos con ancla, o bien **pasar al siguiente** cuatrimestre del plan (`advance`: `current_term + 1` + nuevo periodo) o **confirmar ancla** (`confirm`) al periodo destino. No elige alumno a alumno; los irregulares se excluyen o van en otra corrida / CSV. |
| **Importación de cuatrimestres (CSV)** | Misma familia de datos (cuatrimestre + periodo del alumno), pero por fila: se indica explícitamente `current_term` y `academic_period_code` (correcciones, carga puntual, excepciones). No es “+1 a todos”. |
| **Proyección de cuatrimestre** | Periodo escolar esperado para un requisito del plan a partir del **ancla del alumno** (no de la etiqueta de generación): `sequence_ancla + (term_requisito − current_term)`. En prosa: “si hoy está en el 4 en Sep–Dic 2025, ¿en qué periodo escolar caería el 6?”. |
| **Periodo / temporada de proyecto** | Ventana (`project_periods`) por tipo de proyecto: `draft` → `open` → `closed`. |
| **Inscrito** | Alumno en `project_period_participants` de un periodo. |
| **Asesor académico** | Docente (`users` + `teacher_profiles`) asignado vía `repository_advisors`. |
| **Asesor empresarial** | Persona externa (no usuario) en catálogo `business_advisors`. |
| **Afiliación** | Vínculo persona↔empresa en el tiempo (`business_advisor_affiliations`), con contacto. |
| **Asignación BA** | Fila en `repository_business_advisors`: vínculo al proyecto + **snapshot**. |
| **Snapshot** | JSON inmutable de cómo se capturó el asesor/empresa en ese proyecto. |
| **Capacidad** | Tope de proyectos que un asesor académico puede llevar en un periodo. |
| **Carga (load)** | Conteo de asignaciones académicas activas (`released_at` null) del asesor en el periodo. |
| **Override** | Asignar fuera de elegibilidad/capacidad con permiso + motivo. |
| **Career-scoped** | Actor limitado a carreras de sus `career_assignments` activas como director. |
| **pending_review** | Registro de catálogo creado por usuario; aún no validado. |
| **verified** | Registro de catálogo usable en búsqueda global. |
| **merged** | Registro absorbido por otro; no se usa para nuevas búsquedas. |
| **Confirmación BA** | El asesor externo confirma/rechaza por enlace firmado (o el académico confirma en papel). |

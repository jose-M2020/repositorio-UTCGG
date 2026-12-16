# Planes de estudio

> Prefijo de IDs: `CUR` · Estado: vigente

## Resumen

Planes versionados por carrera (`curricula`) con etapas por nivel (`curriculum_stages`) y requisitos de proyecto por cuatrimestre (`curriculum_requirements`).
No cubre periodos escolares: [10-academic-periods.md](10-academic-periods.md).
No cubre asignación de alumnos al plan ni avance de cohorte: [03-users-and-profiles.md](03-users-and-profiles.md), [flows/cohort-advance-and-calendar.md](../flows/cohort-advance-and-calendar.md).

## Actores

| Actor | Qué hace aquí |
|-------|---------------|
| Administrador / Director | Crear versiones de plan, etapas y requisitos (`curricula.manage`) |

## Conceptos clave

| Término | Significado |
|---------|-------------|
| Plan / ciclo | Recorrido completo de una carrera (`curricula`) |
| Etapa | Tramo por nivel educativo; otorga su título |
| Requisito | Tipo de proyecto esperado en un `term_number` |

## Reglas de negocio

| ID | Regla |
|----|-------|
| CUR-R1 | Unique `(career_id, name)` por plan. |
| CUR-R2 | Etapas con `position` consecutiva desde 1; etapa 1 tiene `first_term_number = 1`; cada siguiente empieza donde termina la anterior. |
| CUR-R3 | Un `education_level_id` aparece una sola vez por plan. |
| CUR-R4 | `term_number` de un requisito está entre 1 y el último cuatrimestre del plan. |
| CUR-R5 | Unique `(curriculum_id, project_type_id, term_number)`. |
| CUR-R6 | No se edita `total_terms` ni se borran etapas/plan si hay alumnos asignados: crear versión nueva. |
| CUR-R7 | `project_types.requires_term = true` significa que el tipo se rige por el plan (inscripción fuera de plan exige motivo en módulos posteriores). |
| CUR-R8 | Gestionar requiere `curricula.manage`. |
| CUR-R9 | Al alta de alumno, el plan activo solo aplica si `applies_from` es null o `applies_from <= starts_at` del periodo de ingreso; si no hay plan aplicable, el alta falla con validación (no se crea perfil a medias). |
| CUR-R10 | No se elimina ni se reduce `total_terms` de una etapa si hay requisitos cuyo `term_number` cae en el rango afectado o quedaría fuera del plan tras resecuenciar. Hay que eliminar o mover esos requisitos antes. Los requisitos no tienen FK a etapa: se anclan al plan por `term_number`. |

## Escenarios

| ID | Actor | Situación | Resultado esperado | Regla |
|----|-------|-----------|--------------------|-------|
| CUR-01 | Director | Agrega TSU (6) e Ingeniería (6) a un plan vacío | Etapas con términos 1–6 y 7–12 | CUR-R2 |
| CUR-02 | Director | Intenta agregar un segundo TSU al mismo plan | Validación falla en `education_level_id` | CUR-R3 |
| CUR-03 | Director | Agrega requisito en término 13 con plan de 12 | Validación falla en `term_number` | CUR-R4 |
| CUR-04 | Alumno | Abre `careers/{id}/curricula` | 403 Forbidden | CUR-R8 |
| CUR-05 | Director | Alta alumno; plan activo con `applies_from` posterior al `starts_at` del periodo de ingreso | Validación: no se asigna plan; mensaje de plan no aplicable | CUR-R9 |
| CUR-06 | Director | Plan TSU+Ing con requisito en cua. 7; intenta eliminar Ingeniería | Flash/validación de error; etapa y requisito siguen | CUR-R10 |
| CUR-07 | Director | Plan TSU+Ing con requisito en cua. 7; intenta eliminar TSU | Error: el requisito quedaría fuera del plan; etapa no se elimina | CUR-R10 |
| CUR-08 | Director | Etapa de 6 cua. con requisito en cua. 6; reduce `total_terms` a 4 | Validación falla en `total_terms` | CUR-R10 |
| CUR-09 | Director | Intenta crear el mismo `project_type_id` + `term_number` otra vez | Validación falla en `term_number` (unique) | CUR-R5 |

## Referencias

- Código: `app/Http/Controllers/CurriculumController.php`, `app/Services/Academic/CurriculumService.php`
- Tablas: `curricula`, `curriculum_stages`, `curriculum_requirements`
- Permisos: `curricula.manage`
- Relacionados: [04-catalogs.md](04-catalogs.md), [10-academic-periods.md](10-academic-periods.md)

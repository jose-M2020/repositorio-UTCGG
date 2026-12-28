# Asesores académicos

> Prefijo de IDs: `ADV` · Estado: vigente

## Resumen

Asignación de docentes (`users` + `teacher_profiles`) a proyectos dentro de un periodo, con elegibilidad por carrera y cupo de carga.
No cubre ciclo de vida del periodo ni inscripción: ver [06-project-periods.md](06-project-periods.md).
Asesor empresarial (persona externa): ver [08-business-advisors-and-companies.md](08-business-advisors-and-companies.md).

## Actores


| Actor               | Qué hace aquí                                         |
| ------------------- | ----------------------------------------------------- |
| Director            | Gestiona cupos, override, asigna y distribuye         |
| Director de carrera | Asigna/distribuye en carreras que gestiona            |
| Docente             | Es elegible si `can_be_advisor` y cumple carrera/cupo |




## Conceptos clave


| Término           | Significado                                                                 |
| ----------------- | --------------------------------------------------------------------------- |
| Saturación        | Ratio carga/cupo; candidatos se ordenan por menor saturación                |
| Primary activo    | Única asignación `role = primary` con `released_at` null por proyecto           |
| Co-asesor activo  | Asignación `role = co_advisor` con `released_at` null; hasta `PROJECTS_MAX_CO_ADVISORS` (default **2**) |




## Reglas de negocio


| ID      | Regla                                                                                                                                                    |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ADV-R1  | Asignar o reasignar asesores solo con periodo en estado `open`.                                                                                          |
| ADV-R2  | Cupo = 0 si `is_available = false`; si no, coalesce(tope del docente en periodo, tope default del periodo, `PROJECTS_DEFAULT_ADVISOR_CAPACITY` = **5**). |
| ADV-R3  | Carga = asignaciones activas (`released_at` null) del asesor en el periodo.                                                                              |
| ADV-R4  | Si carga ≥ cupo, rechazo salvo `advisors.override_capacity` + motivo.                                                                                    |
| ADV-R5  | `can_be_advisor = false` → fuera del pool de elegibles.                                                                                                  |
| ADV-R6  | Elegible solo si alguna carrera del docente cubre la carrera **principal** del proyecto (`repositories.career_id`) y solapa fechas del periodo. Las carreras adicionales (`repository_careers`) **no** amplían el pool de asesores: aplica al listado, a asignar, reasignar, co-asesores y al reparto automático. Cambiar la carrera principal con asesores activos que no son de la nueva carrera se rechaza (REP-R21). |
| ADV-R7  | Director de carrera sin `users.career.any` solo ve/opera sobre sus carreras: detalle del periodo (elegibles, cobertura, inscritos, cupos), asignación, reparto y ajuste de capacidad. |
| ADV-R8  | Un solo asesor `primary` activo por proyecto.                                                                                                            |
| ADV-R9  | Reasignar = liberar el `primary` actual (`released_at`) y asignar otro `primary`; no toca co-asesores.                                                   |
| ADV-R10 | Co-asesor (`role = co_advisor`): requiere `primary` activo; máximo `PROJECTS_MAX_CO_ADVISORS` (default **2**); misma validación de elegibilidad/cupo.   |
| ADV-R11 | Liberar no borra el registro: pone `released_at` (historia).                                                                                             |
| ADV-R12 | Distribución automática: proyectos del periodo sin primary; propone por menor carga proyectada; al aplicar no inventa overrides.                             |
| ADV-R13 | Cobertura: demanda = # proyectos si `is_team_project`, si no # inscritos; sugiere cupo ≈ ceil(demanda / docentes elegibles distintos).                       |
| ADV-R14 | Un docente no puede tener dos asignaciones activas en el mismo proyecto (ni primary+co ni dos co).                                                           |
| ADV-R15 | Carga del periodo cuenta **todas** las asignaciones activas del docente (`primary` y `co_advisor`).                                                      |
| ADV-R16 | Co-asesores en lote: se pueden agregar varios en una sola operación (`advisor_ids[]`, máx. `PROJECTS_MAX_CO_ADVISORS`). Cada uno pasa las mismas validaciones (ADV-R10, R14, cupo/override con motivo por docente en `override_reasons[id]`). Todo o nada: si uno falla, no se asigna ninguno. |




## Flujos



### Asignación manual (primary)

```mermaid
flowchart TD
  A[Asignar docente al proyecto] --> B{¿Periodo open?}
  B -->|no| X[Error]
  B -->|sí| C{¿Ya hay primary activo?}
  C -->|sí| Y[Usar reasignar]
  C -->|no| D{¿Elegible y con cupo?}
  D -->|sí| E[Queda como primary]
  D -->|no| F{¿Override + motivo?}
  F -->|sí| E
  F -->|no| X
```

### Asignación de co-asesor

```mermaid
flowchart TD
  A[Asignar co-asesor] --> B{¿Hay primary activo?}
  B -->|no| X[Error]
  B -->|sí| C{¿Docente ya activo en el proyecto?}
  C -->|sí| X
  C -->|no| D{¿Menos de max co-asesores?}
  D -->|no| X
  D -->|sí| E{¿Elegible y con cupo?}
  E -->|sí| F[Queda como co_advisor]
  E -->|no| G{¿Override + motivo?}
  G -->|sí| F
  G -->|no| X
```





### Reparto automático

1. Toma proyectos del periodo sin primary.
2. Mira demanda por carrera y escasez de cupo.
3. Propone pares docente↔proyecto priorizando menor carga proyectada.
4. Al aplicar, asigna lo propuesto; lo no asignable queda como fallo.



## Escenarios

| ID | Actor | Situación | Resultado esperado | Regla |
|----|-------|-----------|--------------------|-------|
| ADV-01 | Director | Periodo aún en `draft`; intenta asignar docente a un proyecto del periodo | Asignación rechazada | ADV-R1 |
| ADV-02 | Director | Proyecto ya tiene primary activo; intenta un `assign` de otro docente (sin flujo de reasignar) | Error; el primary actual no se toca | ADV-R8 |
| ADV-03 | Director | Docente elegible con carga = cupo (ej. cupo 5, ya 5 activos); sin permiso/motivo de override | Asignación rechazada; no se crea fila activa | ADV-R4 |
| ADV-04 | Director con `advisors.override_capacity` | Mismo docente a tope; envía asignación **con motivo** de override | Se crea asignación primary activa pese a superar cupo | ADV-R4 |
| ADV-05 | Sistema (pool) | Docente solo con career_assignment en ER; proyecto del periodo es carrera TIC | Docente **no** entra al pool de elegibles | ADV-R6 |
| ADV-06 | Sistema (pool) | Docente con assignments activas en TIC y ER; proyecto TIC; `can_be_advisor = true`; carga < cupo | Docente aparece elegible; ordenado por menor saturación frente a pares | ADV-R6 |
| ADV-07 | Sistema (pool) | Docente con `teacher_profiles.can_be_advisor = false` | No aparece en el pool aunque tenga carrera y cupo | ADV-R5 |
| ADV-08 | Director | Usa reasignar: primary Ana activa → Bob | Fila de Ana queda con `released_at` set; Bob queda como primary activo | ADV-R9 |
| ADV-09 | Director | Lanza distribución automática sobre 3 proyectos sin primary; uno no tiene elegibles con cupo | Se asignan los que se puedan; el sin cupo/elegibles queda como fallo **sin** crear override automático | ADV-R12 |
| ADV-10 | Director de carrera (solo TIC) | Intenta asignar asesor a un proyecto de carrera ER | Operación rechazada por alcance de carrera | ADV-R7 |
| ADV-11 | Director | Proyecto con primary Ana; asigna a Bob con `role = co_advisor` | Se crea fila activa `co_advisor` de Bob; Ana sigue como primary | ADV-R10 |
| ADV-12 | Director | Proyecto sin primary; intenta asignar `co_advisor` | Asignación rechazada; no se crea fila | ADV-R10 |
| ADV-13 | Director | Proyecto con primary y ya 2 co-asesores activos (max default); intenta un tercero | Asignación rechazada | ADV-R10 |
| ADV-14 | Director | Primary Ana activa; intenta asignar a Ana como `co_advisor` | Asignación rechazada (docente ya activo en el proyecto) | ADV-R14 |
| ADV-15 | Sistema (carga) | Docente con 1 primary y 1 co_advisor activos en el periodo | `currentLoad` = 2 | ADV-R15 |
| ADV-16 | Director de carrera (solo TIC) | Abre el detalle de un periodo con elegibles TIC y ER | `eligibleAdvisors` y cobertura solo incluyen carrera TIC; no aparecen asesores solo-ER | ADV-R7 |
| ADV-17 | Director de carrera (solo TIC) | Intenta upsert de capacidad para un docente solo asignado a ER | Validación rechazada en `user_id`; no se guarda el cupo | ADV-R7 |
| ADV-18 | Director | Proyecto con primary y 1 co-asesor activo (máx. 2); envía 2 co-asesores en lote | Rechazado: el segundo excede el máximo; no se crea ninguna fila nueva | ADV-R16 |
| ADV-19 | Sistema (pool) | Proyecto TIC con ER en `repository_careers`; docente solo con career_assignment en ER | Docente **no** aparece elegible ni se puede asignar sin override; las carreras adicionales solo aplican a alumnos | ADV-R6 |




## Referencias

- Código: `app/Services/Advisors/*`
- Tablas: `repository_advisors`, `advisor_period_capacities` ([database-schema](../technical/database-schema.md))
- Permisos: `advisors.assign`, `advisors.distribute`, `advisors.capacity.manage`, `advisors.override_capacity`
- Relacionados: [06-project-periods.md](06-project-periods.md), [03-users-and-profiles.md](03-users-and-profiles.md), [flows/academic-advisor-assignment.md](../flows/academic-advisor-assignment.md)


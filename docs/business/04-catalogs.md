# Catálogos institucionales

> Prefijo de IDs: `CAT` · Estado: vigente

## Resumen

Carreras, tipos de proyecto y niveles educativos que parametrizan usuarios y proyectos.
No cubre catálogo de empresas/asesores empresariales: ver [08-business-advisors-and-companies.md](08-business-advisors-and-companies.md).
CRUD de estos catálogos: en la práctica **admin-only** (permisos no van en defaults de rol).

## Actores

| Actor | Qué hace aquí |
|-------|---------------|
| Administrador | CRUD de `careers`, `project_types`, `education_levels` |
| Cualquier creador de proyecto/usuario | Solo selecciona registros `is_active` |

## Reglas de negocio

| ID | Regla |
|----|-------|
| CAT-R1 | `careers.code` es identificador estable usado en forms/API. |
| CAT-R2 | Solo carreras con `is_active` son seleccionables al crear proyectos/usuarios. |
| CAT-R3 | FK desde proyectos/perfiles a carrera: **restrictOnDelete**. |
| CAT-R4 | Solo niveles educativos `is_active` son seleccionables. |
| CAT-R5 | Solo existen periodos para tipos con `requires_academic_advisor = true`. |
| CAT-R6 | `requires_business_advisor = true` exige datos mínimos de asesor empresarial (+ empresa) al sync de organización. |
| CAT-R7 | `is_team_project = true` → en cobertura de periodo, demanda = # proyectos (no # inscritos). |
| CAT-R8 | `requires_term` y `requires_internship_flow` están en catálogo; poco enforcement runtime hoy (ver [99-known-gaps](99-known-gaps.md)). |
| CAT-R9 | Las reglas leen la configuración **actual** del tipo: cambiarla afecta de inmediato también a los proyectos existentes, sin quitar a nadie de su equipo. El formulario avisa cuántos proyectos usan el tipo. |
| CAT-R10 | En la página de inicio solo aparecen carreras con `is_active`, `show_on_home` e `image_path`, en su orden de catálogo. Cada una muestra cuántos proyectos públicos la tienen como carrera **principal**, los mismos que lista su enlace; sin proyectos públicos se muestra sin enlace. |

### Semilla actual (referencia)

| `code` | Académico | Empresarial | Team | Equipo abierto |
|--------|-----------|-------------|------|----------------|
| `integrative` | sí | no | sí | no |
| `internship` | sí | sí | — | no |
| `special_project` | no | no | — | sí |

### Flags de `project_types`

| Flag | Efecto |
|------|--------|
| `requires_academic_advisor` | Exige periodo abierto al crear/actualizar; habilita periodos. Sin él, el proyecto no usa periodo y solo lo crea personal (REP-R24) |
| `has_open_team` | Equipo abierto: acepta alumnos activos de cualquier carrera y cuatrimestre, y solo el titular o el responsable lo cambian (REP-R31, REP-R32) |
| `requires_business_advisor` | Exige organización (asesor + empresa) |
| `is_team_project` | Demanda de cobertura = proyectos |
| `requires_term` | Flag "se rige por el plan": inscripción fuera de plan exige motivo (enforcement en módulos de inscripción) |
| `requires_internship_flow` | Almacenado; poco enforcement |

## Escenarios

| ID | Actor | Situación | Resultado esperado | Regla |
|----|-------|-----------|--------------------|-------|
| CAT-01 | Alumno con `repositories.create` | Envía create de proyecto con código de carrera cuyo `is_active = false` | Validación falla en el campo de carrera; no se crea el proyecto | CAT-R2 |
| CAT-02 | Director | Intenta crear un `project_period` para el tipo `special_project` (`requires_academic_advisor = false`) | No se permite / no aplica periodo para ese tipo; no queda fila de periodo usable | CAT-R5 |
| CAT-03 | Alumno | Crea o actualiza proyecto tipo `internship` (`requires_business_advisor = true`) sin nombre de asesor ni empresa | Validación de organización falla; el proyecto no queda guardado con organización incompleta | CAT-R6 |
| CAT-04 | Sistema (cobertura de periodo) | Tipo `integrative` con `is_team_project = true`, 10 inscritos y 4 proyectos en el periodo | La demanda de cobertura se calcula como **4** (proyectos), no como 10 inscritos | CAT-R7 |
| CAT-05 | Admin | Intenta borrar una carrera que aún tiene proyectos o perfiles apuntándola | Delete bloqueado por FK `restrictOnDelete` | CAT-R3 |
| CAT-06 | Visitante | Abre el inicio; TIC tiene 3 proyectos públicos y 1 privado | TIC muestra "3 proyectos" | CAT-R10 |

## Referencias

- Código: seeders de `careers` / `project_types` / `education_levels`
- Tablas: `careers`, `project_types`, `education_levels` ([database-schema](../technical/database-schema.md))
- Permisos: `careers.*`, `project_types.*`, `education_levels.*`
- Relacionados: [05-repositories.md](05-repositories.md), [06-project-periods.md](06-project-periods.md)

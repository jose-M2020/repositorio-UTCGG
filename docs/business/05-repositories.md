# Repositorios

> Prefijo de IDs: `REP` · Estado: vigente

## Resumen

Proyecto académico con metadatos, miembros, archivos, periodo opcional y organización opcional.
No cubre detalle de periodos/asesores académicos: ver [06-project-periods.md](06-project-periods.md) y [07-academic-advisors.md](07-academic-advisors.md).
No cubre detalle de organización BA: ver [08-business-advisors-and-companies.md](08-business-advisors-and-companies.md).

## Actores

| Actor | Qué hace aquí |
|-------|---------------|
| Alumno / docente / gestor | Crea y edita repositorios (con permiso) |
| Miembro | Gestiona datos, miembros, archivos, organización |
| Visitante | Consulta solo repositorios públicos |
| Admin | Bypass de membresía |

## Reglas de negocio

| ID | Regla |
|----|-------|
| REP-R1 | `visibility = public` → `is_public = true` y aparece en índice público. |
| REP-R2 | Guest / no autorizado ante repo privado recibe **404**. |
| REP-R3 | Show público: solo archivos `is_public`; relacionados = misma carrera, públicos, máx. 6; sin asesor empresarial ni contactos. |
| REP-R4 | Crear exige `repositories.create` y datos base: título, descripción, keywords, generación, códigos activos de carrera/tipo/nivel, `visibility`. |
| REP-R5 | Si el tipo tiene `requires_academic_advisor`, `period_id` obligatorio y periodo `open` del mismo tipo. |
| REP-R6 | `requires_business_advisor` **no** bloquea el create; el BA se adjunta después desde gestión (ver [08](08-business-advisors-and-companies.md)). |
| REP-R7 | `member_emails` al crear: máximo **8**, distintos, solo usuarios con rol `student` existentes; el creador siempre se agrega. |
| REP-R8 | El creador siempre queda como miembro. |
| REP-R9 | Editar exige miembro (o admin) + `repositories.edit`. |
| REP-R10 | No se puede cambiar de periodo si hay asesor académico activo. |
| REP-R11 | Periodo nuevo debe ser del tipo correcto y estar abierto (o mantener el actual). |
| REP-R12 | Sync de organización en **update** solo si el request trae `company` o `business_advisor`; create no sincroniza organización. |
| REP-R13 | Si el update dispara sync de BA, attach usa `send_confirmation = false`. Agregar miembros en settings solo permite alumnos. |
| REP-R14 | Con `project_period_id`, `academic_period_id` debe coincidir con el del periodo de proyecto (asignación/validación al guardar). |
| REP-R15 | Al crear con periodo, copia `curriculum_requirement_id` y `term_number` del participante del creador, si existe. |
| REP-R16 | Si `curriculum_requirement_id` está presente, debe pertenecer a un plan de la carrera principal del repositorio. |
| REP-R17 | `education_level_id` en alta con periodo: nivel de la etapa del requisito si aplica; si no, nivel del alumno registrante. |
| REP-R18 | `repository_careers` no puede repetir `repositories.career_id`. Colaboradores de otra carrera requieren esa carrera en `repository_careers`. Las carreras adicionales solo amplían a los **alumnos** colaboradores; los asesores académicos siguen limitados a la carrera principal (ADV-R6). |
| REP-R19 | El update acepta payload **parcial** (guardado por sección en Configuración): solo se validan y guardan los campos enviados; los no enviados conservan su valor actual. La regla de periodo/tipo (incl. REP-R10) solo se evalúa si se envía `project_type` o `project_period_id` (el que falte se toma del repositorio). Enviar `project_period_id` vacío/null sí lo limpia. |
| REP-R20 | Buscador de alumnos del equipo (`users.search` con `{repository}`): solo devuelve alumnos cuya carrera (`student_profiles.career_id`) es la principal o una de `repository_careers`, y que aún no son miembros. Al agregar, `RepositoryMemberCareerGuard` aplica la misma regla. |
| REP-R21 | Cambiar la carrera principal (`career` en update): no puede ser una de `repository_careers` (primero se quita de adicionales), y todos los alumnos miembros deben seguir en una carrera permitida (nueva principal o adicionales). Si alguno quedaría fuera, el cambio se rechaza y se listan sus nombres. Además, cada asesor académico **activo** (primary y co-asesores; el historial no cuenta) debe tener una asignación de carrera vigente en la nueva principal; si no, se rechaza y se listan sus nombres. Nadie se quita automáticamente. |
| REP-R22 | Quitar una carrera adicional: se rechaza si algún alumno miembro quedaría fuera de las carreras restantes (principal + otras adicionales); se listan sus nombres y primero hay que quitarlos del equipo. |

## Flujos

### Condicionales al crear

```mermaid
flowchart TD
  A[Tipo de proyecto] --> B{requires_academic_advisor?}
  B -->|sí| C[period_id obligatorio y open del mismo tipo]
  B -->|no| D[period opcional/null]
  A --> E{requires_business_advisor?}
  E -->|sí| F[Nota FE: BA se agrega después en gestión]
  E -->|no| G[Sin BA requerido]
```

### Wizard FE (pasos)

1. Información del repositorio
2. Proyecto (tipo, nivel, periodo, carrera, generación)
3. Colaboradores (solo alumnos)
4. Ajustes / visibilidad

Asesores académicos y empresariales: sección en **gestionar repositorio**, no en el create.

## Escenarios

| ID | Actor | Situación | Resultado esperado | Regla |
|----|-------|-----------|--------------------|-------|
| REP-01 | Visitante | Entra al índice público de repositorios | Solo aparecen repos con `is_public = true`; los privados no listan | REP-R1 |
| REP-02 | Visitante | Abre por slug un repo con `is_public = false` | Respuesta **404** | REP-R2 |
| REP-03 | Visitante | Abre un repo público que tiene 3 archivos públicos y 2 privados, más un asesor empresarial adjunto | Ve solo los 3 archivos públicos y metadatos del proyecto; **no** ve asesor empresarial ni contactos; relacionados ≤ 6 de la misma carrera | REP-R3 |
| REP-04 | Alumno | Crea repo tipo `integrative` sin `period_id`, o con periodo `draft`/`closed` | Validación falla: exige periodo `open` del mismo tipo | REP-R5 |
| REP-05 | Alumno | Crea repo tipo `integrative` con periodo `open` correcto, sin BA | Repo creado; creador queda en `repository_user`; **no** se asigna asesor académico ni empresarial automáticamente | REP-R5 |
| REP-06 | Alumno | Crea repo tipo con `requires_business_advisor` sin empresa/asesor | Repo creado OK; BA pendiente de adjuntar en gestión | REP-R6 |
| REP-07 | Docente autenticado con permiso de edición, **no** miembro del repo | Envía update del repositorio | **403** | REP-R9 |
| REP-08 | Creador | En el wizard envía 9 emails distintos en `member_emails` | Validación falla (`max:8`); no se crea el repo | REP-R7 |
| REP-09 | Miembro | Intenta cambiar `project_period_id` mientras hay un `repository_advisors` primary activo (`released_at` null) | Cambio de periodo rechazado | REP-R10 |
| REP-10 | Miembro | Update de visibilidad **sin** claves `company`/`business_advisor` | Solo cambia visibilidad; no toca BA ni empresa | REP-R12 |
| REP-11 | Miembro | Intenta agregar un docente como colaborador en settings | Validación falla: solo alumnos | REP-R13 |
| REP-12 | Miembro | Agrega en `repository_careers` la misma carrera que `career_id` del repo | Alta rechazada | REP-R18 |
| REP-13 | Alumno | Crea repo ligado a periodo tras inscribirse según plan | `academic_period_id` y snapshots de plan alineados al periodo/participante | REP-R14 REP-R15 |
| REP-14 | Miembro | En Configuración guarda solo la sección General (título, descripción, keywords) | Se actualizan esos campos; carrera, tipo, nivel, periodo, generación y visibilidad no cambian | REP-R19 |
| REP-15 | Miembro | Repo TIC con ER en `repository_careers`; busca alumnos para el equipo | Ve alumnos TIC y ER que no son miembros; no ve alumnos de MM, docentes ni miembros actuales. Agregar un alumno de MM se rechaza | REP-R18 REP-R20 |
| REP-16 | Miembro | Repo TIC con ER adicional; cambia la carrera principal a ER | Rechazado: primero debe quitar ER de adicionales | REP-R21 |
| REP-17 | Miembro | Repo TIC con un alumno TIC en el equipo; cambia la principal a MM | Rechazado, con el nombre del alumno que quedaría fuera | REP-R21 |
| REP-18 | Miembro | Repo TIC con ER adicional y solo alumnos ER; cambia la principal a MM | Se guarda: todos siguen en una carrera permitida | REP-R21 |
| REP-19 | Miembro | Repo TIC con co-asesor activo solo de TIC; cambia la principal a MM | Rechazado, con el nombre del asesor | REP-R21 ADV-R6 |
| REP-20 | Miembro | Repo TIC con asesor activo de TIC y MM (y uno liberado de otra carrera); cambia la principal a MM | Se guarda: el asesor activo también es de MM y el historial no cuenta | REP-R21 |
| REP-21 | Miembro | Repo TIC con ER adicional y un alumno ER; quita ER | Rechazado, con el nombre del alumno; ER sigue como adicional | REP-R22 |
| REP-22 | Miembro | Repo TIC con ER adicional y solo alumnos TIC; quita ER | Se quita ER | REP-R22 |

## Referencias

- Código: `app/Http/Controllers/RepositoryController.php`, `RepositoryCareerController`, `RepositoryPlanSnapshotService`, `RepositoryObserver`, `StoreRepositoryRequest`, `UpdateRepositoryRequest`, `RepositoryOrganizationService`
- Tablas: `repositories`, `repository_careers`, `repository_user` ([database-schema](../technical/database-schema.md))
- Permisos: `repositories.create`, `repositories.edit`, `repositories.destroy`, `repositories.index`
- Relacionados: [04-catalogs.md](04-catalogs.md), [06-project-periods.md](06-project-periods.md), [08-business-advisors-and-companies.md](08-business-advisors-and-companies.md), [09-files-and-media.md](09-files-and-media.md)

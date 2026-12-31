# Proyectos

> Prefijo de IDs: `REP` · Estado: vigente

## Resumen

Trabajo académico con metadatos, miembros, archivos, periodo opcional y organización opcional.
No cubre detalle de periodos/asesores académicos: ver [06-project-periods.md](06-project-periods.md) y [07-academic-advisors.md](07-academic-advisors.md).
No cubre detalle de organización BA: ver [08-business-advisors-and-companies.md](08-business-advisors-and-companies.md).

## Actores

| Actor | Qué hace aquí |
|-------|---------------|
| Alumno / docente / gestor | Crea y edita proyectos (con permiso) |
| Miembro | Gestiona datos, miembros, archivos, organización |
| Asesor académico, docente o director | Consulta sin modificar, según sus permisos (REP-R35) |
| Visitante | Consulta solo proyectos públicos |
| Admin | Bypass de membresía |

## Reglas de negocio

En estas reglas, **alumno** es el usuario con `user_type = academic` y **personal** es cualquier otro tipo; no depende del nombre de su rol.

Los tipos de proyecto son un catálogo editable en `/project-types`: ninguna regla depende de su nombre o código, solo de su configuración. **Tipo con periodo** es el que tiene `requires_academic_advisor`; **tipo sin periodo**, el que no. **Equipo abierto** es el del tipo con `has_open_team`; las dos opciones son independientes.

| ID | Regla |
|----|-------|
| REP-R1 | `visibility = public` → `is_public = true` y aparece en índice público. |
| REP-R2 | Guest / no autorizado ante proyecto privado recibe **404**. |
| REP-R3 | Show público: solo archivos `is_public`; relacionados = misma carrera, públicos, máx. 6; sin asesor empresarial ni contactos. |
| REP-R4 | Crear exige `repositories.create`, título, descripción y palabras clave. Los datos académicos no se capturan salvo en REP-R25. Todo proyecto nace **privado**. |
| REP-R5 | Si el tipo tiene `requires_academic_advisor`, `project_period_id` obligatorio y periodo `open` del mismo tipo, con un alumno inscrito (`enrolled`). |
| REP-R6 | `requires_business_advisor` **no** bloquea el create; el BA se adjunta después desde gestión (ver [08](08-business-advisors-and-companies.md)). |
| REP-R7 | `member_ids` al crear: máximo **8**, distintos, solo alumnos activos que cumplan las reglas del equipo (REP-R18, REP-R26, REP-R33; o REP-R31); el creador siempre se agrega. |
| REP-R8 | El creador siempre queda como miembro. |
| REP-R9 | Editar exige miembro (o admin) + `repositories.edit`. |
| REP-R10 | No se puede cambiar de periodo si hay asesor académico activo. |
| REP-R11 | Periodo nuevo debe ser del tipo correcto y estar abierto (o mantener el actual). |
| REP-R12 | Sync de organización en **update** solo si el request trae `company` o `business_advisor`; create no sincroniza organización. |
| REP-R13 | Si el update dispara sync de BA, attach usa `send_confirmation = false`. Agregar miembros en settings solo permite alumnos (`user_type = academic`). |
| REP-R14 | Con `project_period_id`, `academic_period_id` debe coincidir con el del periodo de proyecto (asignación/validación al guardar). |
| REP-R15 | Al crear con periodo, copia `curriculum_requirement_id` y `term_number` de la inscripción del alumno del proyecto, si existen. |
| REP-R16 | Si `curriculum_requirement_id` está presente, debe pertenecer a un plan de la carrera principal del proyecto. |
| REP-R17 | `education_level_id` en alta con periodo: nivel de la etapa del requisito si aplica; si no, nivel del alumno del proyecto. |
| REP-R18 | `repository_careers` no puede repetir `repositories.career_id`. Colaboradores de otra carrera requieren esa carrera en `repository_careers`. Las carreras adicionales solo amplían a los **alumnos** colaboradores; los asesores académicos siguen limitados a la carrera principal (ADV-R6). |
| REP-R19 | El update acepta payload **parcial** (guardado por sección en Configuración): solo se validan y guardan los campos enviados; los no enviados conservan su valor actual. La regla de periodo/tipo (incl. REP-R10) solo se evalúa si se envía `project_type` o `project_period_id` (el que falte se toma del proyecto). Enviar `project_period_id` vacío/null sí lo limpia. |
| REP-R20 | Buscador de alumnos del equipo (`users.search` con `{repository}`): solo devuelve alumnos con `academic_status = active` cuya carrera (`student_profiles.career_id`) es la principal o una de `repository_careers` (cualquiera en REP-R31), que aún no son miembros y, si el proyecto tiene periodo, que cumplen REP-R26 y REP-R33. Al agregar se aplican las mismas reglas. |
| REP-R21 | Cambiar la carrera principal (`career` en update): no puede ser una de `repository_careers` (primero se quita de adicionales), y todos los alumnos miembros deben seguir en una carrera permitida (nueva principal o adicionales). Si alguno quedaría fuera, el cambio se rechaza y se listan sus nombres. Además, cada asesor académico **activo** (primary y co-asesores; el historial no cuenta) debe tener una asignación de carrera vigente en la nueva principal; si no, se rechaza y se listan sus nombres. Nadie se quita automáticamente. |
| REP-R22 | Quitar una carrera adicional: se rechaza si algún alumno miembro quedaría fuera de las carreras restantes (principal + otras adicionales); se listan sus nombres y primero hay que quitarlos del equipo. |
| REP-R23 | Tipo, carrera, nivel, generación y periodo se copian **una vez** al crear: con periodo, de la inscripción y el perfil del alumno; sin periodo, de su perfil. El alumno debe tener `academic_status = active`. Si su carrera cambió después de inscribirse, hay que actualizar la inscripción antes de crear. |
| REP-R24 | Un alumno solo crea proyectos con periodo, a partir de su inscripción; es suyo y se ignora cualquier dato académico que envíe. Los tipos sin `requires_academic_advisor` no usan periodo y solo los crea personal: crearlos es la autorización. Al alumno sin proyecto disponible no se le ofrece "Crear proyecto". Si crea personal, elige tipo, periodo (si aplica) y alumno; con asignación de carrera vigente y sin `users.career.any`, solo alumnos de sus carreras. |
| REP-R25 | Sin alumno solo se puede crear un tipo sin `requires_academic_advisor`. Captura la carrera (activa; limitada a las suyas como en REP-R24) y, opcional, el nivel; la generación queda vacía. |
| REP-R26 | Un alumno tiene como máximo **un proyecto por periodo de proyecto**. Alumno y colaboradores deben tener inscripción `enrolled` en ese periodo, al crear y al agregar desde Equipo. No aplica a proyectos sin periodo. |
| REP-R27 | La creación es todo o nada: si falla una regla del alumno o de un colaborador, no se guarda el proyecto. |
| REP-R28 | El personal que crea queda como miembro **responsable**: no cuenta como alumno y un alumno no puede quitarlo del equipo. |
| REP-R29 | Tras crear, solo un admin cambia tipo, nivel, carrera principal, generación o periodo; para los demás son de solo lectura. |
| REP-R30 | `lead_user_id` guarda al **alumno titular**: el alumno que crea o el que elige el personal; vacío si el proyecto se creó sin alumno. |
| REP-R31 | **Equipo abierto** (tipo con `has_open_team`): acepta alumnos activos de cualquier carrera, generación y cuatrimestre, sin registrar carreras adicionales. Si el proyecto tiene periodo, siguen necesitando inscripción (REP-R26). |
| REP-R32 | En un equipo abierto solo el titular, el personal responsable o un admin agregan y quitan miembros, y nadie quita al titular. En los demás proyectos lo hace cualquier miembro; si se quita al titular, `lead_user_id` queda vacío. |
| REP-R33 | En proyectos con periodo y sin equipo abierto, el equipo es del **mismo cuatrimestre y periodo**: se compara `project_period_participants.term_number` (el cuatrimestre con el que cada alumno se inscribió) con el del titular. No se compara la etiqueta de generación, para que un alumno atrasado trabaje con quienes cursan lo mismo (USR-R18). |
| REP-R34 | Si un admin cambia el tipo o el periodo, todos los alumnos miembros deben cumplir REP-R18, REP-R26 y REP-R33 en el nuevo (con equipo abierto, solo REP-R26); si alguno no cumple, se rechaza y se listan sus nombres. Pasar a un tipo con periodo exige elegirlo. |
| REP-R35 | La lista del panel se filtra con `scope`: `all` (`repositories.view_any`), `mine` (miembro), `advised` (`repositories.view_advised` y al menos una asesoría activa) y `career` (`repositories.view_career` y al menos una carrera vigente). Solo se ofrecen los que aplican; sin `scope`, o con uno no permitido, se usa `all` si lo tiene y si no `mine`. |
| REP-R36 | Quien consulta sin ser miembro no ve Configuración ni acciones para modificar datos, equipo o archivos. El contacto de la empresa y del asesor empresarial solo lo ven miembros, asesor activo, director de carrera del proyecto, director y admin. |
| REP-R37 | La lista del panel busca en título, palabras clave y nombre de los miembros (cada palabra debe coincidir en alguno) y filtra por carrera principal, tipo, nivel y visibilidad, siempre dentro del alcance elegido. Los filtros solo ofrecen valores presentes en ese alcance; cambiar de alcance los reinicia. Ordena por última actualización, 15 por página. |
| REP-R38 | El buscador de alumnos, al crear y en "Agregar alumnos", compara cada palabra con nombre, apellidos y correo: todas deben coincidir, en cualquier orden. Los resultados llegan por páginas y se cargan más al desplazarse. |
| REP-R39 | La página de inicio usa solo proyectos públicos: los destacados (REP-R41), los 4 más recientes que no estén ya entre los destacados y las 4 palabras clave más usadas. Las cifras son conteos reales: proyectos, archivos públicos, alumnos miembros y carreras principales distintas. |
| REP-R40 | La búsqueda pública es una sola: cada palabra debe coincidir en título, descripción, palabras clave o nombre de un miembro, en cualquier orden. |
| REP-R41 | Destacar un proyecto en el inicio exige `repositories.feature` y poder consultarlo (AUTH-R8); no hace falta ser miembro. Solo se destacan proyectos **públicos**; si el proyecto pasa a privado pierde la marca y no la recupera al publicarse de nuevo. Se pueden marcar los que se quiera y el inicio los muestra **todos**, del marcado más recientemente al más antiguo. Destacar no cambia la fecha de última actualización. La tarjeta muestra tipo, carrera, año (el de inicio del periodo académico; sin periodo no se muestra), autores y un resumen cortado de la descripción; sin portada, muestra una genérica con la carrera. |

## Flujos

### Origen de los datos al crear

```mermaid
flowchart TD
  A{¿Quién crea?} -->|Alumno| B{¿Proyecto con periodo?}
  A -->|Personal| C{requires_academic_advisor?}
  B -->|sí| D[Datos de su inscripción]
  B -->|no| X[Rechazado: lo crea personal]
  C -->|sí| F[Elige periodo open y alumno inscrito]
  C -->|no| G{¿Con alumno?}
  F --> D
  G -->|sí| E[Datos del perfil del alumno]
  G -->|no| H[Captura carrera y nivel opcional]
```

### Wizard FE (pasos)

- **Personal**: Información, Proyecto, Equipo. En Proyecto elige tipo y periodo (si aplica); en un tipo sin periodo indica si habrá alumno titular y, si no, captura la carrera (obligatoria) y el nivel. En Equipo elige al **alumno titular**, de quien salen los datos académicos, y después a los colaboradores; el titular no cuenta para el máximo de REP-R7. Un tipo con periodo se muestra deshabilitado si no tiene ninguno abierto; si solo hay uno, queda elegido.
- **Alumno**: Información y Equipo, con su proyecto en una franja sobre el formulario. Si tiene varios disponibles, lo elige en el paso Proyecto. Sin proyecto disponible, ve el motivo en lugar del formulario.

Cambiar tipo, periodo, titular o carrera vacía los colaboradores elegidos, porque cambia quién puede participar.

Todas las reglas están en Laravel (`StoreRepositoryRequest`); el formulario las consulta con Precognition, sin guardar nada. Nombre, descripción y palabras clave se validan al salir del campo si cambiaron, y ahí se quita el error corregido. Avanzar valida los pasos anteriores al destino; se puede volver a cualquier paso ya visitado. El titular y los colaboradores se validan al crear. Un error abre el paso donde está el campo.

Asesores académicos y empresariales: sección en **gestionar proyecto**, no en el create.

## Escenarios

| ID | Actor | Situación | Resultado esperado | Regla |
|----|-------|-----------|--------------------|-------|
| REP-01 | Visitante | Entra al índice público de proyectos | Solo aparecen proyectos con `is_public = true`; los privados no listan | REP-R1 |
| REP-02 | Visitante | Abre por slug un proyecto con `is_public = false` | Respuesta **404** | REP-R2 |
| REP-03 | Visitante | Abre un proyecto público que tiene 3 archivos públicos y 2 privados, más un asesor empresarial adjunto | Ve solo los 3 archivos públicos y metadatos del proyecto; **no** ve asesor empresarial ni contactos; relacionados ≤ 6 de la misma carrera | REP-R3 |
| REP-04 | Alumno | Crea proyecto tipo `integrative` sin `project_period_id`, o con periodo `draft`/`closed` | Validación falla: exige periodo `open` del mismo tipo | REP-R5 |
| REP-05 | Alumno | Crea proyecto tipo `integrative` con periodo `open` correcto, sin BA | Proyecto creado; creador queda en `repository_user`; **no** se asigna asesor académico ni empresarial automáticamente | REP-R5 |
| REP-06 | Alumno | Crea proyecto tipo con `requires_business_advisor` sin empresa/asesor | Proyecto creado OK; BA pendiente de adjuntar en gestión | REP-R6 |
| REP-07 | Docente autenticado con permiso de edición, **no** miembro del proyecto | Envía update del proyecto | **403** | REP-R9 |
| REP-08 | Creador | En el wizard envía 9 alumnos en `member_ids` | Validación falla (`max:8`); no se crea el proyecto | REP-R7 |
| REP-09 | Miembro | Intenta cambiar `project_period_id` mientras hay un `repository_advisors` primary activo (`released_at` null) | Cambio de periodo rechazado | REP-R10 |
| REP-10 | Miembro | Update de visibilidad **sin** claves `company`/`business_advisor` | Solo cambia visibilidad; no toca BA ni empresa | REP-R12 |
| REP-11 | Miembro | Intenta agregar un docente como colaborador en settings | Validación falla: solo alumnos | REP-R13 |
| REP-12 | Miembro | Agrega en `repository_careers` la misma carrera que `career_id` del proyecto | Alta rechazada | REP-R18 |
| REP-13 | Alumno | Crea proyecto ligado a periodo tras inscribirse según plan | `academic_period_id` y snapshots de plan alineados al periodo/participante | REP-R14 REP-R15 |
| REP-14 | Miembro | En Configuración guarda solo la sección General (título, descripción, keywords) | Se actualizan esos campos; carrera, tipo, nivel, periodo, generación y visibilidad no cambian | REP-R19 |
| REP-15 | Miembro | Proyecto TIC con ER en `repository_careers`; busca alumnos para el equipo | Ve alumnos TIC y ER que no son miembros; no ve alumnos de MM, docentes ni miembros actuales. Agregar un alumno de MM se rechaza | REP-R18 REP-R20 |
| REP-16 | Admin | Proyecto TIC con ER adicional; cambia la carrera principal a ER | Rechazado: primero debe quitar ER de adicionales | REP-R21 |
| REP-17 | Admin | Proyecto TIC con un alumno TIC en el equipo; cambia la principal a MM | Rechazado, con el nombre del alumno que quedaría fuera | REP-R21 |
| REP-18 | Admin | Proyecto TIC con ER adicional y solo alumnos ER; cambia la principal a MM | Se guarda: todos siguen en una carrera permitida | REP-R21 |
| REP-19 | Admin | Proyecto TIC con co-asesor activo solo de TIC; cambia la principal a MM | Rechazado, con el nombre del asesor | REP-R21 ADV-R6 |
| REP-20 | Admin | Proyecto TIC con asesor activo de TIC y MM (y uno liberado de otra carrera); cambia la principal a MM | Se guarda: el asesor activo también es de MM y el historial no cuenta | REP-R21 |
| REP-21 | Miembro | Proyecto TIC con ER adicional y un alumno ER; quita ER | Rechazado, con el nombre del alumno; ER sigue como adicional | REP-R22 |
| REP-22 | Miembro | Proyecto TIC con ER adicional y solo alumnos TIC; quita ER | Se quita ER | REP-R22 |
| REP-23 | Alumno | Inscrito en un periodo `open`; crea y envía además otra carrera y `visibility = public` | Se crea privado, con los datos de su inscripción; lo enviado se ignora | REP-R23 REP-R24 |
| REP-24 | Alumno | Ya tiene un proyecto en el periodo e intenta crear otro | Rechazado | REP-R26 |
| REP-25 | Alumno | Crea con un colaborador no inscrito en el periodo o de otra carrera | Rechazado, con su nombre; no se crea el proyecto | REP-R26 REP-R27 |
| REP-26 | Docente de TIC | Crea un proyecto con periodo eligiendo el periodo y alumno TIC inscrito | Se crea con los datos del alumno; el docente queda como responsable | REP-R24 REP-R28 |
| REP-27 | Docente de TIC | Proyecto de un tipo sin periodo, sin alumno y con carrera MM | Rechazado; con TIC se crea, sin generación | REP-R25 |
| REP-28 | Admin | Proyecto de un tipo sin periodo, sin alumno y con cualquier carrera activa | Se crea | REP-R25 |
| REP-29 | Alumno miembro | Quita al docente responsable | Rechazado | REP-R28 |
| REP-30 | Alumno miembro | Cambia la generación desde Configuración | Rechazado; el admin sí puede | REP-R29 |
| REP-31 | Usuario `academic` con un rol propio que tiene `repositories.create` | Abre el formulario de creación | Lo ve como alumno: sus datos salen de su inscripción | REP-R24 |
| REP-32 | Alumno | Envía la creación de un tipo sin periodo | Rechazado; se le indica que lo registre un docente o director | REP-R24 |
| REP-33 | Titular de un proyecto TIC con equipo abierto | Agrega a un alumno activo de MM y otra generación | Se agrega | REP-R31 REP-R32 |
| REP-34 | Alumno miembro (no titular) de un proyecto con equipo abierto | Agrega o quita miembros | Rechazado | REP-R32 |
| REP-35 | Responsable de un proyecto con equipo abierto | Quita al titular | Rechazado | REP-R32 |
| REP-36 | Alumno de 3.º en un proyecto con periodo | Agrega a uno de 9.º inscrito en el mismo periodo | Rechazado, con su nombre; no aparece en el buscador | REP-R33 |
| REP-37 | Alumno de 3.º en un proyecto con periodo | Agrega a un alumno atrasado de otra generación, inscrito en 3.º en el mismo periodo | Se agrega | REP-R33 |
| REP-38 | Miembro | Agrega a un alumno con baja temporal | Rechazado; no aparece en el buscador | REP-R20 |
| REP-39 | Admin | Cambia a un tipo con periodo un proyecto que no lo usaba, con un alumno sin inscripción | Rechazado, con el nombre del alumno | REP-R34 |
| REP-40 | Titular de un proyecto con periodo y equipo abierto | Agrega a un alumno de otra carrera y cuatrimestre | Se agrega si está inscrito en el periodo y no tiene proyecto en él; si no, se rechaza | REP-R26 REP-R31 |
| REP-41 | Docente | Crea un proyecto de un tipo sin periodo y sin equipo abierto, con un colaborador de otra carrera | Rechazado, con su nombre | REP-R18 REP-R25 |
| REP-42 | Director de carrera de TIC y MM | Elige "De mis carreras" en la lista | Ve los proyectos de TIC y MM, públicos y privados; ninguno de otra carrera | REP-R35 |
| REP-43 | Docente que no asesora ningún proyecto | Abre la lista | No se le ofrece "Que asesoro" | REP-R35 |
| REP-44 | Docente de la carrera, no asesor ni miembro | Abre un proyecto con empresa asignada | Ve el nombre de la empresa, sin correo, teléfono ni RFC; no hay pestaña Configuración | REP-R36 |
| REP-45 | Docente en "Que asesoro" | Busca el nombre de un alumno | Solo ve los proyectos que asesora donde ese alumno es miembro | REP-R37 |
| REP-46 | Director | Lista con un proyecto cuyo tipo exige asesor académico y no lo tiene | La fila muestra "Sin asesor académico" | REP-R37 |
| REP-47 | Docente | Busca "Ana López" para elegir al titular | Aparece Ana López y no otras alumnas llamadas Ana | REP-R38 |
| REP-48 | Visitante | Busca "Ana López riego"; Ana López es miembro de un proyecto público titulado "Riego automatizado" | Aparece ese proyecto | REP-R40 |
| REP-49 | Visitante | Abre el inicio y nadie ha destacado proyectos | Ve los recientes; la sección "Proyectos destacados" no aparece | REP-R39 REP-R41 |
| REP-50 | Director, no miembro | Destaca un proyecto público desde su página del panel | Aparece primero en "Proyectos destacados" | REP-R41 |
| REP-51 | Docente miembro del proyecto, sin `repositories.feature` | Intenta destacarlo | No ve el botón; la petición responde **403** | REP-R41 |
| REP-52 | Miembro | Hace privado un proyecto destacado y después lo publica otra vez | Ya no está destacado | REP-R41 |

## Referencias

- Código: `app/Http/Controllers/RepositoryController.php`, `RepositoryCareerController`, `PublicHomeData`, `RepositoryCreator`, `RepositoryOriginResolver`, `RepositoryPeriodGuard`, `RepositoryPlanSnapshotService`, `RepositoryObserver`, `StoreRepositoryRequest`, `UpdateRepositoryRequest`, `RepositoryOrganizationService`
- Tablas: `repositories`, `repository_careers`, `repository_user` ([database-schema](../technical/database-schema.md))
- Permisos: `repositories.create`, `repositories.edit`, `repositories.destroy`, `repositories.index`, `repositories.feature`
- Relacionados: [04-catalogs.md](04-catalogs.md), [06-project-periods.md](06-project-periods.md), [08-business-advisors-and-companies.md](08-business-advisors-and-companies.md), [09-files-and-media.md](09-files-and-media.md)

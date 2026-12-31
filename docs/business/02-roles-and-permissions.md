# Roles, permisos y autorización

Fuente: `app/Support/Permissions.php`, `app/Support/UserRoles.php` (`rolesForType`, `userTypeForRole`, `typeOptions`), policies, middleware.

## Roles de sistema

| Rol | Guard | Notas |
|-----|-------|-------|
| `admin` | web | Sin permisos sembrados; `Gate::before` concede **todo** |
| `director` | web | Alcance institucional amplio |
| `career_director` | web | Alcance por carrera(s) gestionada(s) |
| `teacher` | web | Docente / posible asesor académico |
| `student` | web | Alumno |

Compatibilidad rol ↔ `user_type` (columna `roles.user_type`; API: `UserRoles::rolesForType` / `userTypeForRole`; front: `userTypes[].roles`):

| Rol (sistema) | `user_type` |
|---------------|-------------|
| `student` | `academic` |
| `teacher`, `career_director` | `workforce` |
| `admin`, `director` | `staff` |

Roles nuevos (p. ej. `student_guest`) deben declarar `user_type` al crearse; con `academic` aparecen en el segmento Académico del alta/listado de usuarios y usan perfil estudiante.

`roles.name` es el identificador técnico Spatie (estable, snake_case). `roles.label` es el nombre visible en español (UI); en el alta se genera `name` como slug de ese nombre y luego el identificador queda fijo.

## Capas de autorización

```mermaid
flowchart TD
  A[Request] --> B{¿admin?}
  B -->|sí| Z[Permitir]
  B -->|no| C{¿permiso Spatie?}
  C -->|no| X[403]
  C -->|sí| D{¿capa adicional?}
  D -->|AuthorizeMember| E{¿miembro del proyecto?}
  D -->|AuthorizeRepositoryViewer| H{¿puede consultarlo?}
  D -->|Career scope| F{¿carrera gestionada?}
  D -->|Policy BA| G{¿regla de catálogo?}
  E -->|no| X
  H -->|no| X
  F -->|no| X
  G -->|no| X
  E -->|sí| Z
  H -->|sí| Z
  F -->|sí| Z
  G -->|sí| Z
```

1. **Spatie** (`can('…')`) — qué acción.
2. **Middleware** — `AuthorizeMember` para modificar (admin o miembro del proyecto); `AuthorizeRepositoryViewer` para consultar en el panel (AUTH-R8, `RepositoryAccess`).
3. **Career scope** — alta/edición de usuarios limitada a carreras del director (`EnsureCanManageUser` / `managedCareerIds`).
4. **Policies de catálogo BA** — verify/contact/attach con reglas de filas (`CatalogAuthorization`).

## Matriz de permisos por defecto

`Permissions::defaultsForRole`. Admin = bypass.

| Área | director | career_director | teacher | student |
|------|:--------:|:---------------:|:-------:|:-------:|
| users.index/create/edit | ✓ | ✓ | — | — |
| users.destroy | ✓ | — | — | — |
| users.toggle-active / update-role / password-link | ✓ | ✓ | — | — |
| users.search | ✓ | ✓ | ✓ | ✓ |
| users.career.any | ✓ | — | — | — |
| users.assign.* | CD,T,S | T,S | — | — |
| roles / careers / project_types / education_levels CRUD | —* | —* | — | — |
| repositories.index/create/edit | ✓ | ✓ | ✓ | ✓ |
| repositories.destroy | ✓ | ✓ | ✓ | — |
| repositories.view_any | ✓ | — | — | — |
| repositories.view_career | — | ✓ | ✓ | — |
| repositories.view_advised | — | ✓ | ✓ | — |
| repositories.feature | ✓ | — | — | — |
| files.index/create/edit/destroy | ✓ | ✓ | ✓ | ✓ |
| files.view_private | ✓ | ✓ | — | — |
| project_periods CRUD | ✓ | index | — | — |
| academic_periods.manage | ✓ | — | — | — |
| curricula.manage | ✓ | — | — | — |
| terms.advance / terms.advance.any | any | advance | — | — |
| terms.import | ✓ | — | — | — |
| students.lifecycle / students.lifecycle.any | any | lifecycle | — | — |
| academic_calendar.view | ✓ | ✓ | ✓ | — |
| advisors.capacity.manage / override_capacity | ✓ | — | — | — |
| advisors.assign / distribute | ✓ | ✓ | — | — |
| business_advisors.search/create/attach/view_contact | ✓ | ✓ | ✓ | ✓ |
| business_advisors.verify | ✓ | ✓ | ✓ | — |
| business_advisors.merge | ✓ | ✓ | — | — |
| business_advisors.manage / view_audit / privacy_requests / export | ✓ | — | — | — |
| companies.create | ✓ | ✓ | ✓ | ✓ |
| companies.verify | ✓ | ✓ | ✓ | — |
| companies.merge | ✓ | ✓ | — | — |

\* Definidos en catálogo de permisos pero **no** en defaults de rol → en la práctica solo admin (Gate).

## Quién puede asignar qué rol

| Actor | Puede asignar |
|-------|----------------|
| director | career_director, teacher, student |
| career_director | teacher, student |
| teacher / student | ninguno (defaults) |

Requiere permiso dinámico `users.assign.{role}` (`RoleAssignPermissionSync`).

## Navegación del panel

El menú se arma con los permisos del usuario, no con su rol: cada enlace aparece si tiene el permiso de su página.

| Grupo | Enlaces |
|-------|---------|
| (sin título) | Mis proyectos ("Proyectos" con cualquier permiso `repositories.view_*`) |
| Ciclo académico | Calendario académico, Periodos escolares, Avance de cohorte, Periodos de proyecto |
| Personas y empresas | Usuarios, Asesores empresariales, Solicitudes ARCO |
| Configuración | Carreras, Tipos de proyecto, Niveles educativos, Roles y permisos |

## Escenarios de autorización

| ID | Actor | Situación | Resultado esperado | Regla |
|----|-------|-----------|--------------------|-------|
| AUTH-01 | Visitante (sin sesión) | Solicita la URL de show de un proyecto con `is_public = false` | Respuesta **404**; no se revela que el proyecto existe | AUTH-R1 |
| AUTH-02 | Docente autenticado, con `repositories.edit`, pero **no** figura en `repository_user` | Intenta modificar el proyecto (update, equipo, archivos) | Respuesta **403** por `AuthorizeMember` | AUTH-R2 |
| AUTH-03 | `career_director` de TIC, sin permiso `users.career.any` | Intenta editar un alumno cuya carrera es ER | Respuesta **403**; no se aplica el cambio | AUTH-R3 |
| AUTH-04 | Docente con `business_advisors.verify` | Intenta verificar un `business_advisor` en `pending_review` que él mismo creó | Verificación rechazada (policy / validación); el registro sigue `pending_review` | AUTH-R4 |
| AUTH-05 | Alumno con `business_advisors.search` | Busca un asesor ya `verified` (query ≥ 3 caracteres) | Aparece en resultados con correo enmascarado; sin teléfono ni correo completo | AUTH-R5 |
| AUTH-06 | Alumno A | Busca un asesor `pending_review` creado por el alumno B | El pendiente de B **no** aparece en los resultados de A | AUTH-R5 |
| AUTH-07 | Admin | Cualquier acción gateada (roles, catálogos, proyectos ajenos) | Permitido por `Gate::before` sin necesitar el permiso Spatie sembrado | AUTH-R6 |
| AUTH-08 | Usuario cuyos permisos solo le dan "Mis proyectos" (alumno por defecto) | Entra al panel | Ve una barra superior, sin sidebar | AUTH-R7 |
| AUTH-09 | El mismo usuario, tras recibir `academic_calendar.view` | Entra al panel | Ve el sidebar con Mis proyectos y Calendario académico | AUTH-R7 |
| AUTH-10 | Docente que asesora un proyecto del que no es miembro | Lo abre en el panel | Lo consulta con todos sus archivos, sin acciones para modificarlo | AUTH-R8 |
| AUTH-11 | Docente de TIC, sin relación con el proyecto | Abre un proyecto privado de TIC / uno de ER | El de TIC se abre en consulta; el de ER responde **403** | AUTH-R8 |

### Reglas referenciadas

| ID | Regla |
|----|-------|
| AUTH-R1 | Guest / no autorizado ante proyecto privado recibe **404** (ocultar existencia). |
| AUTH-R2 | Modificar un proyecto exige admin o membresía (`AuthorizeMember`). |
| AUTH-R3 | Sin `users.career.any`, el gestor solo opera usuarios de carreras que dirige. |
| AUTH-R4 | Nadie verifica un registro de catálogo BA que él mismo creó. |
| AUTH-R5 | Búsqueda BA: solo validados + pendientes propios; contacto enmascarado en lista. |
| AUTH-R6 | Rol `admin`: `Gate::before` concede todas las abilities. |
| AUTH-R7 | El panel muestra sidebar solo si los permisos dan más de un destino; con uno, usa barra superior. Un grupo sin enlaces no se muestra. |
| AUTH-R8 | Consultar un proyecto sin ser miembro depende del permiso: `repositories.view_any` (todos), `repositories.view_career` (carrera principal del proyecto entre las carreras vigentes del usuario) o `repositories.view_advised` (asignación de asesor activa). Solo da lectura; las acciones con regla propia, como asignar asesores (ADV-R7), se conservan. |

## Referencias

- Código: `app/Support/Permissions.php`, `app/Support/UserRoles.php`; acceso a proyectos en `app/Services/Repositories/RepositoryAccess.php`; menú en `resources/js/shared/components/sidebar/nav-groups.ts`
- Relacionados: [03-users-and-profiles.md](03-users-and-profiles.md), [08-business-advisors-and-companies.md](08-business-advisors-and-companies.md)

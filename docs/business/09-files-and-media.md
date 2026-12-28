# Archivos e imágenes

> Prefijo de IDs: `FILE` · Estado: vigente

## Resumen

Documentos del proyecto (tabla `files` + disco) e imágenes de portada/galería (JSON `repositories.images`).
No cubre metadatos ni visibilidad del proyecto: ver [05-repositories.md](05-repositories.md).

## Actores

| Actor | Qué hace aquí |
|-------|---------------|
| Miembro / admin | Sube, edita, borra documentos e imágenes |
| Asesor académico / director | Consulta y descarga, incluidos los privados (FILE-R4) |
| Visitante | Solo ve/descarga archivos con `is_public = true` en proyectos públicos |

## Reglas de negocio

| ID | Regla |
|----|-------|
| FILE-R1 | Subir/editar/borrar documentos e imágenes exige miembro del proyecto (o admin) + permisos `files.*`. |
| FILE-R2 | Archivos nuevos suelen nacer privados; el miembro puede marcar `is_public`. |
| FILE-R3 | En show público solo se listan archivos con `is_public = true`. |
| FILE-R4 | Ver y descargar un archivo privado: admin, miembro, asesor académico activo con `repositories.view_advised`, o quien puede consultar el proyecto (AUTH-R8) y tiene `files.view_private`. Los demás que lo consultan solo ven los públicos. |
| FILE-R5 | `document_path` de cartas/aceptación de asesores empresariales se trata como privado (URL firmada temporal cuando se exponga). |
| FILE-R6 | Imágenes viven en JSON `repositories.images` (paths); eliminar por índice actualiza ese JSON. |
| FILE-R7 | Una carga exige al menos un documento **o** una imagen; las imágenes de portada se pueden subir solas. Portadas: **mínimo 1 y máximo 5 por proyecto** (cuentan las que ya tiene); PNG, JPG o WebP (sin SVG); hasta 5 MB c/u; entre 800×450 y 6000×6000 px. La primera es la portada. |
| FILE-R8 | El mínimo de 1 portada se exige al pasar el proyecto de privado a público (no al crearlo). Un proyecto público no puede quitar su última imagen. Mientras falte, el checklist del resumen muestra “Al menos una imagen de portada” como requerido. |

## Escenarios

| ID | Actor | Situación | Resultado esperado | Regla |
|----|-------|-----------|--------------------|-------|
| FILE-01 | Visitante | Intenta descargar un `files` del proyecto con `is_public = false` | Descarga denegada (403 / no autorizado) | FILE-R4 |
| FILE-02 | Visitante | Abre show de proyecto público con 2 docs públicos, 1 privado y cover en `images` | Lista solo los 2 docs públicos; cover accesible por URL pública; el privado no aparece | FILE-R3 |
| FILE-03 | Miembro del proyecto | Sube un documento nuevo | Fila en `files` creada, normalmente con `is_public = false`, almacenada en el disco configurado | FILE-R2 |
| FILE-04 | Miembro | Marca ese documento como `is_public = true` | El archivo pasa a listarse también en el show público | FILE-R2 |
| FILE-05 | Miembro | Elimina la imagen en el índice 1 de `repositories.images` (había 3 paths) | El JSON `images` queda con 2 paths; no hay tabla hija que borrar | FILE-R6 |
| FILE-06 | Usuario autenticado no miembro (ni admin) | Intenta subir o borrar un archivo del proyecto | **403** / denegado | FILE-R1 |
| FILE-07 | Miembro | Sube solo una imagen de portada, sin documentos | Se agrega el path a `repositories.images`; no se crea fila en `files` | FILE-R7 |
| FILE-08 | Miembro | Envía la carga sin documentos ni imágenes | Rechazada con error de validación | FILE-R7 |
| FILE-09 | Miembro | El proyecto tiene 4 imágenes y sube 2 más | Rechazado: solo puede agregar 1 | FILE-R7 |
| FILE-10 | Miembro | Sube una imagen de 400×300 px o un SVG | Rechazado con error por imagen | FILE-R7 |
| FILE-11 | Miembro | Intenta hacer público un proyecto privado sin imágenes | Rechazado; sigue privado hasta que suba una portada | FILE-R8 |
| FILE-12 | Miembro | Intenta quitar la única imagen de un proyecto público | Rechazado; la imagen se conserva | FILE-R8 |
| FILE-13 | Docente de la carrera, sin asesorar el proyecto ni ser miembro | Abre Archivos de un proyecto con 1 documento público y 2 privados | Ve solo el público; descargar un privado por URL responde **403** | FILE-R4 |

## Referencias

- Código: controladores/servicios de files; panel de proyecto
- Tablas: `files`; columna `repositories.images` ([database-schema](../technical/database-schema.md))
- Permisos: `files.*`
- Relacionados: [05-repositories.md](05-repositories.md)

# Periodos escolares

> Prefijo de IDs: `ACP` · Estado: vigente

## Resumen

Calendario escolar institucional (`academic_periods`): ventanas con fechas reales (Ene–Abr, May–Ago, Sep–Dic).
No cubre temporadas de proyecto (`project_periods`): ver [06-project-periods.md](06-project-periods.md).
No cubre planes de estudio ni avance de cohorte: ver [99-known-gaps.md](99-known-gaps.md).

## Actores

| Actor | Qué hace aquí |
|-------|---------------|
| Administrador / Director | CRUD, generar rango, marcar el periodo actual |
| Staff con `academic_periods.manage` | Igual |

## Conceptos clave

| Término | Significado |
|---------|-------------|
| Código `AAAA-N` | `N` = 1 Ene–Abr, 2 May–Ago, 3 Sep–Dic |
| `sequence` | Consecutivo global inmutable asignado al crear |
| Periodo actual | A lo más uno con `status = current` |

## Reglas de negocio

| ID | Regla |
|----|-------|
| ACP-R1 | `code` único con formato `^\d{4}-[1-3]$`. |
| ACP-R2 | `sequence` = `max(sequence) + 1` al crear; no se edita. |
| ACP-R3 | `ends_at > starts_at`; sin traslape de fechas con otros periodos. |
| ACP-R4 | A lo más un periodo `current`; al marcar uno, el anterior `current` pasa a `closed`. |
| ACP-R5 | Generar rango (`from`→`to`) crea solo códigos faltantes con fechas por defecto editables. |
| ACP-R6 | Gestionar requiere `academic_periods.manage`. |

## Ciclo de vida

```mermaid
stateDiagram-v2
  [*] --> planned: crear / generar
  planned --> current: marcar actual
  current --> closed: otro periodo se marca actual
  planned --> [*]: borrar
  closed --> current: marcar actual de nuevo
```

## Flujos

### Generar periodos

1. Actor con permiso indica `from` y `to` (códigos).
2. El sistema crea periodos consecutivos faltantes (3 por año) con fechas por defecto.
3. El actor edita fechas reales si hace falta.

### Marcar actual

1. Actor elige un periodo.
2. En la misma transacción: el `current` previo (si hay) pasa a `closed`; el elegido queda `current`.

## Escenarios

| ID | Actor | Situación | Resultado esperado | Regla |
|----|-------|-----------|--------------------|-------|
| ACP-01 | Director | Crea periodo con fechas que traslapan otro | Validación falla en `starts_at`; no se crea | ACP-R3 |
| ACP-02 | Director | Ya hay `2026-1` `current`; marca `2026-2` | `2026-2` = `current`; `2026-1` = `closed` | ACP-R4 |
| ACP-03 | Director | Genera `2024-3`→`2025-1` sin datos previos | Quedan exactamente esos dos códigos con sequence 1 y 2 | ACP-R5 |
| ACP-04 | Alumno | Intenta abrir el índice de periodos escolares | 403 Forbidden | ACP-R6 |
| ACP-05 | Director | Crea segundo periodo tras uno existente sequence=1 | Nuevo periodo con `sequence = 2` | ACP-R2 |

## Referencias

- Código: `app/Http/Controllers/AcademicPeriodController.php`, `app/Services/Academic/AcademicPeriodService.php`
- Tablas: `academic_periods` ([database-schema](../technical/database-schema.md))
- Permisos: `academic_periods.manage`
- Relacionados: [01-glossary.md](01-glossary.md), [06-project-periods.md](06-project-periods.md), [99-known-gaps.md](99-known-gaps.md)

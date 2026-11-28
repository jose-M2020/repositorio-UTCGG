import { Link } from '@inertiajs/react';
import type { AcademicCalendarPayload } from '../types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';

type EducationLevelOption = {
  id: number;
  code: string;
  name: string;
};

type CareerOption = {
  id: number;
  code: string;
  name: string;
};

type Filters = {
  from_sequence: number;
  to_sequence: number;
  career_ids: number[];
  education_level_id: number | null;
};

type AcademicCalendarContainerProps = {
  calendar: AcademicCalendarPayload;
  filters: Filters;
  educationLevels: EducationLevelOption[];
  careers: CareerOption[];
};

const cellKey = (periodId: number, careerId: number) => `${periodId}:${careerId}`;

export const AcademicCalendarContainer = ({
  calendar,
  filters,
  educationLevels,
  careers,
}: AcademicCalendarContainerProps) => {
  const cellMap = new Map(
    calendar.cells.map((cell) => [cellKey(cell.academic_period_id, cell.career_id), cell]),
  );

  return (
    <main className="page-container space-y-6 py-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            Calendario académico
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Línea de tiempo institucional · Periodos {filters.from_sequence}–
            {filters.to_sequence} · Alumnos sin ancla:{' '}
            {calendar.students_without_anchor}
          </p>
        </div>
        <form method="get" className="flex flex-wrap items-end gap-2 text-sm">
          <label className="space-y-1">
            <span className="block font-medium">Desde</span>
            <input
              type="number"
              name="from_sequence"
              defaultValue={filters.from_sequence}
              className="w-24 rounded-md border border-slate-300 px-2 py-1"
              aria-label="Secuencia inicial"
            />
          </label>
          <label className="space-y-1">
            <span className="block font-medium">Hasta</span>
            <input
              type="number"
              name="to_sequence"
              defaultValue={filters.to_sequence}
              className="w-24 rounded-md border border-slate-300 px-2 py-1"
              aria-label="Secuencia final"
            />
          </label>
          {educationLevels.length > 0 ? (
            <label className="space-y-1">
              <span className="block font-medium">Nivel</span>
              <select
                name="education_level"
                defaultValue={filters.education_level_id ?? ''}
                className="rounded-md border border-slate-300 px-2 py-1"
                aria-label="Nivel educativo"
              >
                <option value="">Todos</option>
                {educationLevels.map((level) => (
                  <option key={level.id} value={level.id}>
                    {level.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {careers.map((career) => (
            <input
              key={career.id}
              type="hidden"
              name="career_id[]"
              value={career.id}
            />
          ))}
          <button
            type="submit"
            className="rounded-md bg-slate-900 px-3 py-1.5 text-white dark:bg-slate-100 dark:text-slate-900"
          >
            Filtrar
          </button>
        </form>
      </header>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Periodo escolar</TableHead>
            {calendar.careers.map((career) => (
              <TableHead key={career.id}>{career.code}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {calendar.periods.map((period) => (
            <TableRow key={period.id}>
              <TableCell className="font-medium">
                {period.code}
                <span className="block text-xs text-slate-500">{period.name}</span>
              </TableCell>
              {calendar.careers.map((career) => {
                const cell = cellMap.get(cellKey(period.id, career.id));
                return (
                  <TableCell key={career.id} className="align-top text-xs">
                    {cell?.items.length ? (
                      <ul className="space-y-1">
                        {cell.items.map((item) => (
                          <li key={item.project_type_code}>
                            {item.project_type_name}: {item.expected_students}
                            <span className="text-slate-500">
                              {' '}
                              ({item.confirmed_students} conf.)
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {careers.length > 0 ? (
        <p className="text-sm text-slate-600">
          Plan de la carrera:{' '}
          <Link
            href={`/careers/${careers[0].id}/curriculum`}
            className="underline"
          >
            {careers[0].name}
          </Link>
        </p>
      ) : null}
    </main>
  );
};
import type { StudentProfileSummary } from '../types';

const academicStatusLabels: Record<string, string> = {
  active: 'Activo',
  temporary_leave: 'Baja temporal',
  dropped: 'Baja definitiva',
  graduated: 'Egresado',
  titled: 'Titulado',
};

type StudentAcademicSummaryProps = {
  profile: StudentProfileSummary;
};

export const StudentAcademicSummary = ({ profile }: StudentAcademicSummaryProps) => {
  return (
    <dl className="mt-6 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
      <div>
        <dt className="text-sm text-muted-foreground">Generación</dt>
        <dd className="font-medium">{profile.generation ?? '—'}</dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Plan de estudios</dt>
        <dd className="font-medium">{profile.curriculum_name ?? '—'}</dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Cuatrimestre actual</dt>
        <dd className="font-medium">{profile.current_term ?? '—'}</dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Periodo ancla</dt>
        <dd className="font-medium">{profile.term_anchor ?? '—'}</dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Periodo de ingreso</dt>
        <dd className="font-medium">{profile.entry_period ?? '—'}</dd>
      </div>
      <div>
        <dt className="text-sm text-muted-foreground">Estado académico</dt>
        <dd className="font-medium">
          {academicStatusLabels[profile.academic_status] ?? profile.academic_status}
        </dd>
      </div>
    </dl>
  );
};
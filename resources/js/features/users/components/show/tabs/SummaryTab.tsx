import type { ReactNode } from 'react';
import { Deferred, Link } from '@inertiajs/react';
import { show as showRepository } from '@/actions/App/Http/Controllers/RepositoryController';
import { Skeleton } from '@/shared/components/ui';
import { USER_TYPE } from '@/shared/types';
import type {
  UserShowDetails,
  UserSummaryExtras,
} from '../../../types/show';
import { AlertsList } from '../AlertsList';
import { PlanTimeline } from '../student/PlanTimeline';

type SummaryTabProps = {
  user: UserShowDetails;
  summary?: UserSummaryExtras | null;
  onNavigateTab: (tab: string) => void;
};

const Definition = ({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) => (
  <div>
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd className="font-medium text-foreground">{value ?? '—'}</dd>
  </div>
);

const SummaryFallback = () => (
  <div className="space-y-4">
    <Skeleton className="h-40 w-full rounded-xl" />
    <div className="grid gap-4 sm:grid-cols-2">
      <Skeleton className="h-48 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  </div>
);

export const SummaryTab = ({
  user,
  summary,
  onNavigateTab,
}: SummaryTabProps) => {
  const profile = user.student_profile;
  const teacher = user.teacher_profile;
  const staff = user.staff_profile;

  return (
    <div className="space-y-6">
      {user.user_type === USER_TYPE.ACADEMIC ? (
        <Deferred data="summary" fallback={<SummaryFallback />}>
          {summary ? (
            <>
              <PlanTimeline timeline={summary.timeline} pace={summary.pace} />
              <AlertsList
                alerts={summary.alerts}
                onNavigate={(href) => {
                  const match = href.match(/tab=([a-z_]+)/);
                  if (match?.[1]) onNavigateTab(match[1]);
                }}
              />
            </>
          ) : null}
        </Deferred>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {user.user_type === USER_TYPE.ACADEMIC && profile ? (
          <section className="space-y-4 rounded-xl border border-border bg-card p-6">
            <h2 className="text-base font-semibold">Datos académicos</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              <Definition label="Matrícula" value={profile.student_number} />
              <Definition
                label="Carrera"
                value={profile.career?.name ?? user.career_name ?? user.career}
              />
              <Definition label="Plan" value={profile.curriculum?.name} />
              <Definition
                label="Nivel actual"
                value={profile.education_level?.name ?? profile.education_level?.code}
              />
              <Definition label="Generación" value={profile.generation} />
              <Definition label="Año de ingreso" value={profile.admission_year} />
              <Definition label="Grupo" value={profile.group} />
              <Definition
                label="Turno"
                value={profile.shift_label ?? profile.shift}
              />
              <Definition label="Cuatrimestre" value={profile.current_term} />
              <Definition
                label="Estado académico"
                value={profile.academic_status_label}
              />
            </dl>
          </section>
        ) : null}

        {user.user_type === USER_TYPE.WORKFORCE && teacher ? (
          <>
            <section className="space-y-4 rounded-xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold">Datos laborales</h2>
              <dl className="grid gap-4 sm:grid-cols-2">
                <Definition label="No. empleado" value={teacher.employee_number} />
                <Definition
                  label="Carrera principal"
                  value={
                    teacher.primary_career?.name ?? teacher.primary_career?.code
                  }
                />
                <Definition label="Departamento" value={teacher.department} />
                <Definition label="Especialidad" value={teacher.specialty} />
                <Definition label="Cubículo" value={teacher.office} />
                <Definition
                  label="Grado"
                  value={teacher.academic_degree_label ?? teacher.academic_degree}
                />
                <Definition
                  label="Contrato"
                  value={teacher.contract_type_label ?? teacher.contract_type}
                />
                <Definition label="Ingreso" value={teacher.hired_at} />
              </dl>
            </section>
            <section className="space-y-4 rounded-xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold">Perfil académico</h2>
              <dl className="grid gap-4">
                <Definition
                  label="ORCID"
                  value={
                    teacher.orcid ? (
                      <a
                        href={`https://orcid.org/${teacher.orcid}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-secondary hover:underline"
                      >
                        {teacher.orcid}
                      </a>
                    ) : null
                  }
                />
                <Definition
                  label="Líneas de investigación"
                  value={
                    teacher.research_lines.length > 0
                      ? teacher.research_lines.join(', ')
                      : null
                  }
                />
                <Definition label="Biografía" value={teacher.public_bio} />
              </dl>
            </section>
          </>
        ) : null}

        {user.user_type === USER_TYPE.STAFF && staff ? (
          <section className="space-y-4 rounded-xl border border-border bg-card p-6">
            <h2 className="text-base font-semibold">Datos laborales</h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              <Definition label="No. empleado" value={staff.employee_number} />
              <Definition label="Puesto" value={staff.job_title} />
              <Definition label="Departamento" value={staff.department} />
              <Definition label="Oficina" value={staff.office} />
              <Definition label="Ingreso" value={staff.hired_at} />
            </dl>
          </section>
        ) : null}

        {user.user_type === USER_TYPE.ACADEMIC ? (
          <Deferred data="summary" fallback={<Skeleton className="h-48 rounded-xl" />}>
            <section className="space-y-4 rounded-xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold">Ahora mismo</h2>
              {summary?.current_activity ? (
                <dl className="grid gap-4">
                  <Definition
                    label="Temporada"
                    value={
                      summary.current_activity.period
                        ? `${summary.current_activity.period.code} — ${summary.current_activity.period.name}`
                        : null
                    }
                  />
                  <Definition
                    label="Tipo de proyecto"
                    value={summary.current_activity.project_type}
                  />
                  <Definition
                    label="Repositorio"
                    value={
                      summary.current_activity.repository ? (
                        <Link
                          href={showRepository.url(
                            summary.current_activity.repository.slug,
                          )}
                          className="text-secondary hover:underline"
                        >
                          {summary.current_activity.repository.title}
                        </Link>
                      ) : (
                        'Sin repositorio ligado'
                      )
                    }
                  />
                  <Definition
                    label="Asesor principal"
                    value={summary.current_activity.primary_advisor}
                  />
                </dl>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Sin inscripción activa.
                </p>
              )}
            </section>
          </Deferred>
        ) : null}
      </div>
    </div>
  );
};

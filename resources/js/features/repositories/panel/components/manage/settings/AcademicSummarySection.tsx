import { CardContent } from '@/shared/components/ui';
import type { Repository } from '../../../../shared/types';
import { presentText } from '../format';
import { SettingsSection } from './SettingsSection';

type AcademicSummarySectionProps = {
  repository: Repository;
};

/** Read-only academic data: only an admin can correct it (REP-R29). */
export const AcademicSummarySection = ({
  repository,
}: AcademicSummarySectionProps) => {
  const facts = [
    { label: 'Tipo de proyecto', value: repository.project_type_name },
    { label: 'Nivel', value: repository.academic_degree_name },
    { label: 'Carrera principal', value: repository.career_name },
    { label: 'Generación', value: repository.generation },
    { label: 'Periodo de proyecto', value: repository.project_period?.name },
  ].filter((fact) => presentText(fact.value) !== null);

  return (
    <SettingsSection
      id="academic"
      title="Ficha académica"
      description="Se tomó al crear el repositorio. Si hay un error, pide la corrección al administrador."
    >
      <CardContent>
        <dl className="grid gap-4 sm:grid-cols-2">
          {facts.map((fact) => (
            <div key={fact.label} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{fact.label}</dt>
              <dd className="text-sm font-medium text-foreground">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </SettingsSection>
  );
};

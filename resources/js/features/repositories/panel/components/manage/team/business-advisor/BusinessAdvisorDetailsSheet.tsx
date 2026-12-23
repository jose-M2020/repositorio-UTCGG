import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui';
import type { Repository } from '../../../../../shared/types';
import { presentText } from '../../format';
import {
  teamDrawerBodyClassName,
  teamDrawerClassName,
} from '../../../../constants/teamDrawer';
import { companyFacts, FactList } from '../FactList';
import { FormSection } from './FormSection';
import { statusSentences } from '../../../../utils/businessAdvisorStatus';

const NOT_SET = 'Sin registrar';

type BusinessAdvisorDetailsSheetProps = {
  repository: Repository;
  canViewContact: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const BusinessAdvisorDetailsSheet = ({
  repository,
  canViewContact,
  open,
  onOpenChange,
}: BusinessAdvisorDetailsSheetProps) => {
  const advisor = repository.business_advisor;
  const company = repository.company;

  if (!advisor) {
    return null;
  }

  const sentences = statusSentences(
    advisor,
    company?.status,
    company?.status_label,
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className={teamDrawerClassName}>
        <SheetHeader className="px-6 pr-14">
          <SheetTitle>
            {presentText(advisor.full_name) ?? 'Asesor empresarial'}
          </SheetTitle>
          <SheetDescription>
            Asesor empresarial del repositorio.
          </SheetDescription>
        </SheetHeader>
        <div className={teamDrawerBodyClassName}>
          {sentences.length > 0 ? (
            <FormSection
              title="Estado"
              description="Qué falta y qué ya está listo."
            >
              <ul className="list-disc space-y-1 pl-5 text-sm text-foreground">
                {sentences.map((sentence) => (
                  <li key={sentence}>{sentence}</li>
                ))}
              </ul>
            </FormSection>
          ) : null}
          <FormSection
            title="Asesor"
            description="Persona que guía al equipo dentro de la empresa."
          >
            <FactList
              facts={[
                { label: 'Puesto', value: advisor.job_title },
                { label: 'Área o departamento', value: advisor.department },
                { label: 'Notas', value: advisor.notes, wide: true },
              ]}
              fallback={NOT_SET}
            />
          </FormSection>
          {canViewContact ? (
            <FormSection
              title="Contacto en la empresa"
              description="Datos para comunicarse con el asesor."
            >
              <FactList
                facts={[
                  { label: 'Correo', value: advisor.email },
                  { label: 'Teléfono', value: advisor.phone },
                ]}
                fallback={NOT_SET}
              />
            </FormSection>
          ) : null}
          {company ? (
            <FormSection
              title={presentText(company.name) ?? 'Empresa'}
              description="Empresa donde trabaja el asesor."
            >
              <FactList facts={companyFacts(company)} fallback={NOT_SET} />
            </FormSection>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
};

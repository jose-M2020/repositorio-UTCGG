import { Form } from '@inertiajs/react';
import { useState } from 'react';
import {
  assign,
  assignCoAdvisors,
  reassign,
} from '@/actions/App/Http/Controllers/RepositoryAdvisorController';
import { SelectionList } from '@/shared/components';
import { InputField } from '@/shared/components/form';
import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui';
import type {
  EligibleAdvisorOption,
  Repository,
} from '../../../../shared/types';
import { AdvisorOption, isAdvisorFull } from './advisors/AdvisorOption';
import {
  teamDrawerBodyClassName,
  teamDrawerClassName,
  teamDrawerFooterClassName,
} from '../../../constants/teamDrawer';

export const ASSIGN_ADVISOR_MODES = {
  ASSIGN: 'assign',
  REASSIGN: 'reassign',
  CO_ADVISOR: 'co_advisor',
} as const;

export type AssignAdvisorMode =
  (typeof ASSIGN_ADVISOR_MODES)[keyof typeof ASSIGN_ADVISOR_MODES];

type AssignAdvisorSheetProps = {
  repository: Repository;
  eligibleAdvisors: EligibleAdvisorOption[];
  canOverride: boolean;
  mode: AssignAdvisorMode | null;
  onModeChange: (mode: AssignAdvisorMode | null) => void;
};

const TITLES: Record<AssignAdvisorMode, string> = {
  assign: 'Asignar asesor académico',
  reassign: 'Reasignar asesor académico',
  co_advisor: 'Agregar co-asesores',
};

const formFor = (mode: AssignAdvisorMode, slug: string) => {
  if (mode === ASSIGN_ADVISOR_MODES.REASSIGN) {
    return reassign.form(slug);
  }

  if (mode === ASSIGN_ADVISOR_MODES.CO_ADVISOR) {
    return assignCoAdvisors.form(slug);
  }

  return assign.form(slug);
};

export const AssignAdvisorSheet = ({
  repository,
  eligibleAdvisors,
  canOverride,
  mode,
  onModeChange,
}: AssignAdvisorSheetProps) => {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const isCoAdvisor = mode === ASSIGN_ADVISOR_MODES.CO_ADVISOR;
  const maxCo = repository.max_co_advisors ?? 2;
  const available = Math.max(
    0,
    maxCo - (repository.active_co_advisors?.length ?? 0),
  );
  const selected = eligibleAdvisors.filter((advisor) =>
    selectedIds.includes(advisor.id),
  );
  const needOverride = selected.filter(isAdvisorFull);

  const close = () => {
    setSelectedIds([]);
    onModeChange(null);
  };

  return (
    <Sheet
      open={mode !== null}
      onOpenChange={(open) => (open ? undefined : close())}
    >
      <SheetContent className={teamDrawerClassName}>
        {mode ? (
          <Form
            {...formFor(mode, repository.slug)}
            className="flex h-full min-h-0 flex-col"
            onSuccess={close}
          >
            {({ errors, processing }) => (
              <>
                <SheetHeader className="px-6 pr-14">
                  <SheetTitle>{TITLES[mode]}</SheetTitle>
                  <SheetDescription>
                    {isCoAdvisor
                      ? `Puedes elegir hasta ${available} ${available === 1 ? 'docente' : 'docentes'}. Se muestra la carga de cada uno en el periodo.`
                      : 'Elige un docente elegible del periodo. Se muestra su carga actual.'}
                  </SheetDescription>
                  {isCoAdvisor ? (
                    <p className="text-xs font-medium text-primary tabular-nums">
                      {selectedIds.length} de {available} seleccionados
                    </p>
                  ) : null}
                </SheetHeader>

                <div className={teamDrawerBodyClassName}>
                  {isCoAdvisor ? null : (
                    <input type="hidden" name="role" value="primary" />
                  )}

                  <SelectionList
                    label="Docentes elegibles"
                    items={eligibleAdvisors}
                    getId={(advisor) => advisor.id}
                    renderItem={(advisor) => (
                      <AdvisorOption
                        advisor={advisor}
                        showFullBadge={canOverride}
                      />
                    )}
                    getDisabledReason={(advisor) =>
                      isAdvisorFull(advisor) && !canOverride
                        ? 'Cupo lleno'
                        : null
                    }
                    filterText={(advisor) => advisor.name}
                    searchPlaceholder="Buscar docente por nombre"
                    emptyText={
                      eligibleAdvisors.length === 0
                        ? 'No hay docentes elegibles en este periodo.'
                        : 'Ningún docente coincide con la búsqueda.'
                    }
                    selectedIds={selectedIds}
                    onSelectedChange={setSelectedIds}
                    multiple={isCoAdvisor}
                    max={isCoAdvisor ? available : undefined}
                    name={isCoAdvisor ? 'advisor_ids[]' : 'advisor_id'}
                  />

                  {needOverride.map((advisor) => (
                    <InputField
                      key={advisor.id}
                      id={`override-reason-${advisor.id}`}
                      name={
                        isCoAdvisor
                          ? `override_reasons[${advisor.id}]`
                          : 'override_reason'
                      }
                      label={`Motivo de excepción para ${advisor.name}`}
                      hint={`Tiene ${advisor.load}/${advisor.capacity} proyectos en el periodo.`}
                      required
                      error={
                        isCoAdvisor
                          ? errors[`override_reasons.${advisor.id}`]
                          : errors.override_reason
                      }
                    />
                  ))}

                  {errors.advisor || errors.advisor_id || errors.advisor_ids ? (
                    <p role="alert" className="text-sm text-destructive">
                      {errors.advisor ??
                        errors.advisor_id ??
                        errors.advisor_ids}
                    </p>
                  ) : null}
                </div>

                <SheetFooter className={teamDrawerFooterClassName}>
                  <Button type="button" variant="outline" onClick={close}>
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={processing || selectedIds.length === 0}
                  >
                    {processing
                      ? 'Guardando…'
                      : isCoAdvisor && selectedIds.length > 1
                        ? `Agregar ${selectedIds.length} co-asesores`
                        : 'Guardar'}
                  </Button>
                </SheetFooter>
              </>
            )}
          </Form>
        ) : null}
      </SheetContent>
    </Sheet>
  );
};

import { Form } from '@inertiajs/react';
import { useState } from 'react';
import {
  assign,
  reassign,
} from '@/actions/App/Http/Controllers/RepositoryAdvisorController';
import { InputField, SelectField } from '@/shared/components/form';
import {
  Button,
  Progress,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui';
import type { EligibleAdvisorOption, Repository } from '../../../../shared/types';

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
  co_advisor: 'Agregar co-asesor',
};

const sheetClassName =
  'w-full max-w-none gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md';

export const AssignAdvisorSheet = ({
  repository,
  eligibleAdvisors,
  canOverride,
  mode,
  onModeChange,
}: AssignAdvisorSheetProps) => {
  const [advisorId, setAdvisorId] = useState<string | null>(null);
  const selected = eligibleAdvisors.find(
    (advisor) => String(advisor.id) === advisorId,
  );
  const needsOverride = Boolean(
    selected && selected.load >= selected.capacity && canOverride,
  );
  const capacityPercent =
    selected && selected.capacity > 0
      ? Math.min(100, Math.round((selected.load / selected.capacity) * 100))
      : selected
        ? 100
        : 0;

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setAdvisorId(null);
      onModeChange(null);
    }
  };

  return (
    <Sheet open={mode !== null} onOpenChange={handleOpenChange}>
      <SheetContent className={sheetClassName}>
        {mode ? (
          <Form
            {...(mode === ASSIGN_ADVISOR_MODES.REASSIGN
              ? reassign.form(repository.slug)
              : assign.form(repository.slug))}
            className="flex h-full min-h-0 flex-col"
          >
            {({ errors, processing }) => (
              <>
                <SheetHeader className="px-6 pr-14">
                  <SheetTitle>{TITLES[mode]}</SheetTitle>
                  <SheetDescription>
                    Elige un docente elegible del periodo. La carga se muestra
                    junto al cupo.
                  </SheetDescription>
                </SheetHeader>

                <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-2">
                  <input
                    type="hidden"
                    name="role"
                    value={
                      mode === ASSIGN_ADVISOR_MODES.CO_ADVISOR
                        ? 'co_advisor'
                        : 'primary'
                    }
                  />

                  <SelectField
                    id={`advisor-${mode}`}
                    name="advisor_id"
                    label="Docente"
                    required
                    value={advisorId}
                    onValueChange={setAdvisorId}
                    error={errors.advisor_id ?? errors.advisor}
                    placeholder="Selecciona un docente"
                    options={eligibleAdvisors.map((advisor) => {
                      const isFull = advisor.load >= advisor.capacity;

                      return {
                        value: String(advisor.id),
                        disabled: isFull && !canOverride,
                        label:
                          isFull && !canOverride
                            ? `${advisor.name} (${advisor.load}/${advisor.capacity}) · Cupo lleno`
                            : `${advisor.name} (${advisor.load}/${advisor.capacity})`,
                      };
                    })}
                  />

                  {selected ? (
                    <Progress
                      value={capacityPercent}
                      aria-label="Carga del docente"
                    >
                      <span className="text-xs text-muted-foreground">
                        Carga {selected.load}/{selected.capacity}
                      </span>
                    </Progress>
                  ) : null}

                  {needsOverride ? (
                    <InputField
                      id={`override-reason-${mode}`}
                      name="override_reason"
                      label="Motivo de excepción"
                      required
                      error={errors.override_reason}
                    />
                  ) : null}

                  {eligibleAdvisors.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No hay docentes elegibles en este periodo.
                    </p>
                  ) : null}
                </div>

                <SheetFooter className="px-6">
                  <Button type="submit" disabled={processing || !advisorId}>
                    {processing ? 'Guardando…' : 'Guardar'}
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

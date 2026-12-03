import { useState, type ReactElement, type ReactNode } from 'react';
import { Form } from '@inertiajs/react';
import { TriangleAlertIcon } from 'lucide-react';
import { toast } from 'sonner';
import { store as enroll } from '@/actions/App/Http/Controllers/ProjectPeriodParticipantController';
import { TextareaField } from '@/shared/components/form';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Spinner,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui';
import type { CareerOption } from '../../types';
import type { PreviewCandidate } from '../../types/enrollmentPreview';
import { EnrollByGroupPanel } from './EnrollByGroupPanel';
import { StudentCombobox } from './StudentCombobox';

type EnrollmentMode = 'group' | 'manual';

type EnrollParticipantDialogProps = {
  periodId: number;
  careers: CareerOption[];
  trigger: ReactElement;
  triggerContent: ReactNode;
};

export const EnrollParticipantDialog = ({
  periodId,
  careers,
  trigger,
  triggerContent,
}: EnrollParticipantDialogProps) => {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<EnrollmentMode>('group');
  const [manualSelected, setManualSelected] = useState<PreviewCandidate[]>([]);
  const [groupSelected, setGroupSelected] = useState<PreviewCandidate[]>([]);
  const [showOverride, setShowOverride] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);

  const resetState = () => {
    setMode('group');
    setManualSelected([]);
    setGroupSelected([]);
    setShowOverride(false);
    setSessionKey((current) => current + 1);
  };

  const selectedCandidates =
    mode === 'manual' ? manualSelected : groupSelected;
  const selectedUserIds = selectedCandidates.map((candidate) => candidate.id);
  const outOfPlan = selectedCandidates.filter(
    (candidate) => !candidate.plan_aligned,
  );
  const canSubmit = selectedUserIds.length > 0;
  const needsOverride = outOfPlan.length > 0 || showOverride;

  const footerSummary = !canSubmit
    ? 'Elige al menos un alumno'
    : outOfPlan.length > 0
      ? `${selectedUserIds.length} se inscribirán · ${outOfPlan.length} fuera de plan`
      : `${selectedUserIds.length} se inscribirán`;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          resetState();
        }
      }}
    >
      <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>

      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <DialogHeader className="shrink-0 space-y-1 border-b border-border px-5 pt-5 pb-3 pr-12">
          <DialogTitle>Inscribir alumnos</DialogTitle>
          <DialogDescription>
            Elige quién se inscribe en este periodo. Quien ya está inscrito no
            aparece.
          </DialogDescription>
        </DialogHeader>

        <Form
          {...enroll.form(periodId)}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
          onSuccess={() => {
            toast.success(
              selectedUserIds.length === 1
                ? '1 alumno inscrito'
                : `${selectedUserIds.length} alumnos inscritos`,
            );
            setOpen(false);
            resetState();
          }}
          onError={() => setShowOverride(true)}
        >
          {({ errors, processing }) => {
            const batchError = errors.participants ?? errors.user_ids;
            const showOverrideField =
              needsOverride || Boolean(errors.override_reason);

            return (
              <>
                <div className="flex h-full min-h-72 flex-1 flex-col overflow-hidden">
                  <Tabs
                    value={mode}
                    onValueChange={(value) =>
                      setMode(value as EnrollmentMode)
                    }
                    className="flex min-h-0 flex-1 flex-col gap-0"
                  >
                    <div className="shrink-0 space-y-2 border-b border-border px-5 py-3">
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="group" className="gap-1.5">
                          Por grupo
                          {mode !== 'group' && groupSelected.length > 0 ? (
                            <Badge variant="secondary">
                              {groupSelected.length}
                            </Badge>
                          ) : null}
                        </TabsTrigger>
                        <TabsTrigger value="manual" className="gap-1.5">
                          Por nombre
                          {mode !== 'manual' && manualSelected.length > 0 ? (
                            <Badge variant="secondary">
                              {manualSelected.length}
                            </Badge>
                          ) : null}
                        </TabsTrigger>
                      </TabsList>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {mode === 'group'
                          ? 'Se inscribirán todos los alumnos de la lista. Desmarca a quien no entre.'
                          : 'Busca alumnos y agrégalos a la lista.'}
                      </p>
                    </div>

                    {batchError ? (
                      <div className="shrink-0 px-5 pt-3">
                        <Alert variant="destructive">
                          <AlertTitle>No se pudo inscribir</AlertTitle>
                          <AlertDescription>{batchError}</AlertDescription>
                        </Alert>
                      </div>
                    ) : null}

                    <TabsContent
                      value="group"
                      className="mt-0 flex min-h-0 flex-1 flex-col overflow-hidden px-5 py-4 data-hidden:hidden"
                    >
                      <EnrollByGroupPanel
                        key={sessionKey}
                        periodId={periodId}
                        careers={careers}
                        enabled={open && mode === 'group'}
                        onSelectionChange={(selected) =>
                          setGroupSelected(selected)
                        }
                      />
                    </TabsContent>

                    <TabsContent
                      value="manual"
                      className="mt-0 flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-4 data-hidden:hidden"
                    >
                      <StudentCombobox
                        key={sessionKey}
                        periodId={periodId}
                        enabled={open && mode === 'manual'}
                        selected={manualSelected}
                        onChange={setManualSelected}
                        autoFocus={mode === 'manual'}
                      />
                    </TabsContent>
                  </Tabs>
                </div>

                {selectedUserIds.map((userId) => (
                  <input
                    key={userId}
                    type="hidden"
                    name="user_ids[]"
                    value={userId}
                  />
                ))}

                {showOverrideField ? (
                  <div className="shrink-0 space-y-3 border-t border-border px-5 py-3">
                    {outOfPlan.length > 0 ? (
                      <Alert className="border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
                        <TriangleAlertIcon />
                        <AlertTitle>
                          {outOfPlan.length === 1
                            ? '1 alumno no cursa este proyecto en su cuatrimestre'
                            : `${outOfPlan.length} alumnos no cursan este proyecto en su cuatrimestre`}
                        </AlertTitle>
                        <AlertDescription>
                          Indica el motivo. Se aplicará a todos ellos.
                        </AlertDescription>
                      </Alert>
                    ) : null}
                    <TextareaField
                      id="override_reason"
                      name="override_reason"
                      label="Motivo"
                      error={errors.override_reason}
                      hint="Un solo motivo para quienes no cursan este proyecto en su cuatrimestre."
                      rows={3}
                      required={outOfPlan.length > 0}
                    />
                  </div>
                ) : null}

                <DialogFooter className="relative z-10 mx-0 mb-0 shrink-0 flex-col gap-3 rounded-none border-t border-border bg-popover px-5 py-3 sm:flex-row sm:items-center">
                  <p className="text-sm text-muted-foreground sm:mr-auto">
                    {footerSummary}
                  </p>
                  <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
                    <DialogClose
                      render={<Button type="button" variant="outline" />}
                    >
                      Cancelar
                    </DialogClose>
                    <Button type="submit" disabled={processing || !canSubmit}>
                      {processing ? (
                        <>
                          <Spinner data-icon="inline-start" />
                          Inscribiendo…
                        </>
                      ) : canSubmit ? (
                        `Inscribir ${selectedUserIds.length}`
                      ) : (
                        'Inscribir'
                      )}
                    </Button>
                  </div>
                </DialogFooter>
              </>
            );
          }}
        </Form>
      </DialogContent>
    </Dialog>
  );
};

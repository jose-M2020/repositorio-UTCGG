import { Button } from '@/shared/components/ui';
import { EnrollParticipantDialog } from '../form/EnrollParticipantDialog';
import type { CareerOption, PeriodParticipant } from '../../types';
import { SectionCard } from './SectionCard';

type ProjectPeriodParticipantsSectionProps = {
  periodId: number;
  participants: PeriodParticipant[];
  careers: CareerOption[];
  canEdit: boolean;
};

export const ProjectPeriodParticipantsSection = ({
  periodId,
  participants,
  careers,
  canEdit,
}: ProjectPeriodParticipantsSectionProps) => {
  return (
    <SectionCard
      title="Participantes"
      description="Alumnos inscritos en este periodo de proyecto."
      actions={
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted-foreground">
            {participants.length} inscritos
          </span>
          {canEdit ? (
            <EnrollParticipantDialog
              periodId={periodId}
              careers={careers}
              trigger={<Button type="button" size="sm" />}
              triggerContent="Inscribir alumnos"
            />
          ) : null}
        </div>
      }
    >
      <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
        {participants.map((participant) => (
          <li
            key={participant.id}
            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
          >
            <div className="min-w-0">
              <p className="font-medium text-foreground">{participant.name}</p>
              <p className="truncate text-muted-foreground">
                {participant.email}
              </p>
            </div>
            <p className="text-muted-foreground">
              {participant.career ?? 'Sin carrera'}
              {participant.term_number != null
                ? ` · cua. ${participant.term_number}`
                : ''}
              {participant.override_reason ? ' · excepción' : ''}
            </p>
          </li>
        ))}
        {participants.length === 0 ? (
          <li className="px-4 py-8 text-center text-sm text-muted-foreground">
            Sin alumnos inscritos.
          </li>
        ) : null}
      </ul>
    </SectionCard>
  );
};

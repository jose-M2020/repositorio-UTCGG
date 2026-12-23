import type { RepositoryBusinessAdvisor } from '../../shared/types';
import {
  daysUntil,
  formatDate,
  presentText,
} from '../components/manage/format';

type AcceptanceBadge = {
  label: string;
  variant: 'default' | 'outline';
  className?: string;
  hint: string | null;
};

const expiryHint = (expiresAt: string | null | undefined): string | null => {
  const days = daysUntil(expiresAt);

  if (days === null) {
    return null;
  }

  if (days < 0) {
    return 'El enlace de confirmación venció.';
  }

  if (days === 0) {
    return 'El enlace de confirmación vence hoy.';
  }

  return `El enlace de confirmación vence en ${days} días.`;
};

export const isConfirmationExpired = (
  advisor: RepositoryBusinessAdvisor,
): boolean => {
  const days = daysUntil(advisor.confirmation_expires_at);

  return advisor.acceptance_status === 'pending' && days !== null && days < 0;
};

/** Single badge that sums up whether the advisor accepted the project. */
export const acceptanceBadge = (
  advisor: RepositoryBusinessAdvisor,
): AcceptanceBadge | null => {
  if (advisor.acceptance_status === 'confirmed') {
    const confirmedAt = formatDate(advisor.confirmed_at);

    return {
      label: 'Confirmado',
      variant: 'default',
      hint: confirmedAt ? `Aceptó el proyecto el ${confirmedAt}.` : null,
    };
  }

  if (isConfirmationExpired(advisor)) {
    return {
      label: 'Enlace vencido',
      variant: 'outline',
      className: 'border-destructive/40 text-destructive',
      hint: 'Reenvía la confirmación para que pueda aceptar.',
    };
  }

  if (advisor.acceptance_status === 'pending') {
    return {
      label: 'Por confirmar',
      variant: 'outline',
      className: 'border-accent bg-accent/40 text-accent-foreground',
      hint: expiryHint(advisor.confirmation_expires_at),
    };
  }

  const label = presentText(advisor.acceptance_status_label);

  return label ? { label, variant: 'outline', hint: null } : null;
};

/** Plain sentences that explain every status of the assignment. */
export const statusSentences = (
  advisor: RepositoryBusinessAdvisor,
  companyStatus: string | null | undefined,
  companyStatusLabel: string | null | undefined,
): string[] => {
  const sentences: string[] = [];
  const confirmedAt = formatDate(advisor.confirmed_at);
  const confirmedVia = presentText(advisor.confirmed_via_label);
  const expiresAt = formatDate(advisor.confirmation_expires_at);

  if (advisor.acceptance_status === 'confirmed') {
    sentences.push(
      [
        confirmedAt
          ? `Aceptó el proyecto el ${confirmedAt}.`
          : 'Aceptó el proyecto.',
        confirmedVia ? `Medio: ${confirmedVia}.` : null,
      ]
        .filter(Boolean)
        .join(' '),
    );
  } else if (isConfirmationExpired(advisor)) {
    sentences.push(
      `El enlace de confirmación venció${expiresAt ? ` el ${expiresAt}` : ''}. Reenvía la confirmación para que pueda aceptar.`,
    );
  } else if (advisor.acceptance_status === 'pending') {
    sentences.push(
      `Esperando que confirme por correo que acepta el proyecto.${expiresAt ? ` El enlace vence el ${expiresAt}.` : ''}`,
    );
  } else {
    const label = presentText(advisor.acceptance_status_label);

    if (label) {
      sentences.push(`Confirmación: ${label}.`);
    }
  }

  const catalogLabel = presentText(advisor.catalog_status_label);

  if (advisor.catalog_status === 'pending_review') {
    sentences.push(
      'Su registro es nuevo y el personal aún no lo revisa en el catálogo de asesores.',
    );
  } else if (catalogLabel && advisor.catalog_status !== 'verified') {
    sentences.push(`Registro en el catálogo de asesores: ${catalogLabel}.`);
  }

  const companyLabel = presentText(companyStatusLabel);

  if (companyStatus === 'pending_review') {
    sentences.push(
      'La empresa es nueva y el personal aún no la revisa en el catálogo de empresas.',
    );
  } else if (companyLabel && companyStatus !== 'verified') {
    sentences.push(`Empresa en el catálogo: ${companyLabel}.`);
  }

  return sentences;
};

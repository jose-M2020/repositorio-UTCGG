import type {
  CohortOverviewBucket,
  CohortReferencePeriod,
  CohortStatusOverview,
} from '../types/api';
import { formatTermOrdinal } from './actionLabels';

export type CohortOverviewGroupBy =
  | 'career'
  | 'generation'
  | 'career_generation';

export type CohortOverviewRowStatus =
  | 'up_to_date'
  | 'pending'
  | 'partial'
  | 'behind'
  | 'no_anchor'
  | 'unknown';

export type CohortOverviewRow = {
  key: string;
  title: string;
  subtitle: string | null;
  careerId: number | null;
  entryPeriodId: number | null;
  totalStudents: number;
  pendingStudents: number;
  upToDateStudents: number;
  withoutAnchorStudents: number;
  terms: Array<{ term: number; count: number }>;
  termBreakdown: string;
  anchors: Array<{ label: string; count: number }>;
  anchorLabel: string;
  minAnchorSequence: number | null;
  status: CohortOverviewRowStatus;
  gapSlots: number;
};

export const OVERVIEW_STATUS_LABELS: Record<CohortOverviewRowStatus, string> = {
  up_to_date: 'Al día',
  pending: 'Pendiente de avance',
  partial: 'Parcial',
  behind: 'Atrasado (2+ periodos)',
  no_anchor: 'Sin periodo asignado',
  unknown: 'Sin periodo de referencia',
};

type GroupAccumulator = {
  key: string;
  title: string;
  subtitle: string | null;
  careerId: number | null;
  entryPeriodId: number | null;
  totalStudents: number;
  withoutAnchorStudents: number;
  termCounts: Map<number, number>;
  anchorCounts: Map<
    string,
    { label: string; sequence: number; count: number }
  >;
  minAnchorSequence: number | null;
};

const groupDescriptor = (
  bucket: CohortOverviewBucket,
  groupBy: CohortOverviewGroupBy,
): {
  key: string;
  title: string;
  subtitle: string | null;
  careerId: number | null;
  entryPeriodId: number | null;
} => {
  const careerTitle = bucket.career_code
    ? `${bucket.career_code} — ${bucket.career_name ?? ''}`.trim()
    : 'Sin carrera';
  const entryTitle = bucket.generation ?? bucket.entry_period_code ?? 'Sin ingreso registrado';

  if (groupBy === 'career') {
    return {
      key: `career:${bucket.career_id ?? 'none'}`,
      title: careerTitle,
      subtitle: null,
      careerId: bucket.career_id,
      entryPeriodId: null,
    };
  }

  if (groupBy === 'generation') {
    return {
      key: `entry:${bucket.entry_period_id ?? 'none'}`,
      title: entryTitle,
      subtitle: bucket.entry_period_name
        ? `Ingreso ${bucket.entry_period_name}`
        : null,
      careerId: null,
      entryPeriodId: bucket.entry_period_id,
    };
  }

  return {
    key: `career:${bucket.career_id ?? 'none'}|entry:${bucket.entry_period_id ?? 'none'}`,
    title: careerTitle,
    subtitle: entryTitle,
    careerId: bucket.career_id,
    entryPeriodId: bucket.entry_period_id,
  };
};

const resolveRowStatus = (
  minAnchorSequence: number | null,
  pendingStudents: number,
  upToDateStudents: number,
  referencePeriod: CohortReferencePeriod | null,
): { status: CohortOverviewRowStatus; gapSlots: number } => {
  if (minAnchorSequence === null) {
    return { status: 'no_anchor', gapSlots: 0 };
  }

  if (referencePeriod === null) {
    return { status: 'unknown', gapSlots: 0 };
  }

  const gap = referencePeriod.sequence - minAnchorSequence;
  if (gap <= 0) {
    return { status: 'up_to_date', gapSlots: 0 };
  }

  if (pendingStudents > 0 && upToDateStudents > 0) {
    return { status: 'partial', gapSlots: gap };
  }

  if (gap === 1) {
    return { status: 'pending', gapSlots: 1 };
  }

  return { status: 'behind', gapSlots: gap };
};

export const buildCohortOverviewRows = (
  overview: CohortStatusOverview,
  groupBy: CohortOverviewGroupBy,
): CohortOverviewRow[] => {
  const groups = new Map<string, GroupAccumulator>();

  for (const bucket of overview.buckets) {
    const desc = groupDescriptor(bucket, groupBy);
    let acc = groups.get(desc.key);

    if (!acc) {
      acc = {
        ...desc,
        totalStudents: 0,
        withoutAnchorStudents: 0,
        termCounts: new Map(),
        anchorCounts: new Map(),
        minAnchorSequence: null,
      };
      groups.set(desc.key, acc);
    }

    acc.totalStudents += bucket.student_count;

    if (bucket.anchor_period_id === null || bucket.current_term === null) {
      acc.withoutAnchorStudents += bucket.student_count;
      continue;
    }

    acc.termCounts.set(
      bucket.current_term,
      (acc.termCounts.get(bucket.current_term) ?? 0) + bucket.student_count,
    );

    if (bucket.anchor_sequence !== null) {
      acc.minAnchorSequence =
        acc.minAnchorSequence === null
          ? bucket.anchor_sequence
          : Math.min(acc.minAnchorSequence, bucket.anchor_sequence);

      const anchorKey = String(bucket.anchor_period_id);
      const existing = acc.anchorCounts.get(anchorKey);
      if (existing) {
        existing.count += bucket.student_count;
      } else {
        acc.anchorCounts.set(anchorKey, {
          label:
            bucket.anchor_period_name ??
            bucket.anchor_period_code ??
            '—',
          sequence: bucket.anchor_sequence,
          count: bucket.student_count,
        });
      }
    }
  }

  const rows: CohortOverviewRow[] = [];

  for (const acc of groups.values()) {
    const sortedTerms = Array.from(acc.termCounts.entries()).sort(
      (a, b) => a[0] - b[0],
    );
    const terms = sortedTerms.map(([term, count]) => ({ term, count }));
    const termBreakdown =
      terms.length > 0
        ? terms.map(({ term }) => formatTermOrdinal(term)).join(', ')
        : '—';

    const sortedAnchors = Array.from(acc.anchorCounts.values()).sort(
      (a, b) => a.sequence - b.sequence,
    );
    const anchors = sortedAnchors.map((anchor) => ({
      label: anchor.label,
      count: anchor.count,
    }));

    const anchorLabel =
      anchors.length === 0
        ? 'Sin periodo'
        : anchors.length === 1
          ? anchors[0].label
          : anchors
              .map((anchor) => `${anchor.label} (${anchor.count})`)
              .join(' · ');

    let pendingStudents = 0;
    let upToDateStudents = 0;

    if (overview.reference_period !== null) {
      for (const anchor of sortedAnchors) {
        if (anchor.sequence < overview.reference_period.sequence) {
          pendingStudents += anchor.count;
        } else {
          upToDateStudents += anchor.count;
        }
      }
    }

    const { status, gapSlots } = resolveRowStatus(
      acc.minAnchorSequence,
      pendingStudents,
      upToDateStudents,
      overview.reference_period,
    );

    rows.push({
      key: acc.key,
      title: acc.title,
      subtitle: acc.subtitle,
      careerId: acc.careerId,
      entryPeriodId: acc.entryPeriodId,
      totalStudents: acc.totalStudents,
      pendingStudents,
      upToDateStudents,
      withoutAnchorStudents: acc.withoutAnchorStudents,
      terms,
      termBreakdown,
      anchors,
      anchorLabel,
      minAnchorSequence: acc.minAnchorSequence,
      status,
      gapSlots,
    });
  }

  const statusOrder: Record<CohortOverviewRowStatus, number> = {
    behind: 0,
    partial: 1,
    pending: 2,
    no_anchor: 3,
    unknown: 4,
    up_to_date: 5,
  };

  return rows.sort((left, right) => {
    const byStatus = statusOrder[left.status] - statusOrder[right.status];
    if (byStatus !== 0) {
      return byStatus;
    }
    return left.title.localeCompare(right.title, 'es');
  });
};

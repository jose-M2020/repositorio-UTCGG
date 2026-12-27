import { ImageIcon, ImagePlus } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/components/ui';
import type {
  ReadinessAction,
  ReadinessItem,
  Repository,
} from '../../../../shared/types';
import { formatDateRange, keywordList, presentText } from '../format';
import { ProjectStatusCard } from './ProjectStatusCard';

type OverviewTabProps = {
  repository: Repository;
  readiness: ReadinessItem[];
  onAction: (action: ReadinessAction) => void;
  onManageImages: () => void;
};

type Fact = {
  label: string;
  value: string;
  hint?: string | null;
  wide?: boolean;
};

const joinPresent = (
  values: Array<string | null | undefined>,
): string | null => {
  const present = values
    .map((value) => presentText(value))
    .filter((value): value is string => value !== null);

  return present.length > 0 ? present.join(' · ') : null;
};

const factsFor = (repository: Repository): Fact[] => {
  const facts: Fact[] = [];
  const push = (
    fact: Omit<Fact, 'value'> & { value: string | null | undefined },
  ) => {
    const value = presentText(fact.value);

    if (value) {
      facts.push({ ...fact, value });
    }
  };
  const extraCareers = (repository.additional_careers ?? [])
    .map((career) => presentText(career.name))
    .filter((name): name is string => name !== null);

  push({ label: 'Carrera principal', value: repository.career_name });
  push({ label: 'Generación', value: repository.generation });
  push({ label: 'Tipo de proyecto', value: repository.project_type_name });
  push({ label: 'Nivel', value: repository.academic_degree_name });
  push({
    label: 'Plan de estudios',
    value: repository.in_plan
      ? (presentText(repository.curriculum?.name) ?? 'Dentro del plan')
      : 'Fuera del plan',
    hint: repository.term_number
      ? `Cuatrimestre ${repository.term_number}`
      : null,
  });

  if (extraCareers.length > 0) {
    push({ label: 'Carreras adicionales', value: extraCareers.join(', ') });
  }

  push({
    label: 'Periodo escolar',
    value: repository.academic_period?.name,
    hint: formatDateRange(
      repository.academic_period?.starts_at,
      repository.academic_period?.ends_at,
    ),
  });
  push({
    label: 'Periodo de proyecto',
    value: repository.project_period?.name ?? 'Sin periodo asignado',
    hint: joinPresent([
      formatDateRange(
        repository.project_period?.starts_at,
        repository.project_period?.ends_at,
      ),
      repository.project_period?.status_label,
    ]),
  });

  return facts;
};

export const OverviewTab = ({
  repository,
  readiness,
  onAction,
  onManageImages,
}: OverviewTabProps) => {
  const description = presentText(repository.description);
  const keywords = keywordList(repository.keywords);
  const facts = factsFor(repository);
  const images = repository.image_urls ?? [];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
      <div className="order-2 space-y-4 lg:order-1">
        <Card>
          <CardHeader>
            <CardTitle>Descripción del proyecto</CardTitle>
            <CardDescription>
              Síntesis y palabras clave que se usan en la búsqueda del catálogo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {description ? (
              <p className="max-w-prose text-sm leading-6 whitespace-pre-line text-foreground">
                {description}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">Sin descripción.</p>
            )}

            {keywords.length > 0 ? (
              <div className="space-y-2 border-t border-border pt-4">
                <h3 className="text-xs font-medium text-muted-foreground">
                  Palabras clave
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {keywords.map((keyword) => (
                    <li key={keyword}>
                      <Badge
                        variant="outline"
                        className="max-w-full border-accent bg-accent/30 text-accent-foreground"
                      >
                        <span className="truncate">{keyword}</span>
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {facts.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Ficha académica</CardTitle>
              <CardDescription>
                Adscripción curricular y periodo del repositorio.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                {facts.map((fact) => (
                  <div key={fact.label} className="min-w-0 space-y-0.5">
                    <dt className="text-xs text-muted-foreground">
                      {fact.label}
                    </dt>
                    <dd className="text-sm font-medium text-foreground">
                      {fact.value}
                    </dd>
                    {fact.hint ? (
                      <dd className="text-xs text-muted-foreground">
                        {fact.hint}
                      </dd>
                    ) : null}
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>Galería del proyecto</CardTitle>
            <CardDescription>
              Imágenes de portada que se muestran en la página pública.
            </CardDescription>
            {repository.can_manage ? (
              <CardAction>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onManageImages}
                >
                  <ImagePlus aria-hidden="true" />
                  Gestionar imágenes
                </Button>
              </CardAction>
            ) : null}
          </CardHeader>
          <CardContent>
            {images.length > 0 ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((url, index) => (
                  <li
                    key={`${url}-${index}`}
                    className="overflow-hidden rounded-lg border border-border bg-muted"
                  >
                    <img
                      src={url}
                      alt={`${repository.title}, imagen ${index + 1}`}
                      className="aspect-video w-full object-cover"
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <Empty className="border border-border bg-muted/30">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <ImageIcon />
                  </EmptyMedia>
                  <EmptyTitle>Sin imágenes de portada</EmptyTitle>
                  {repository.can_manage ? (
                    <EmptyDescription>
                      Súbelas desde la pestaña Archivos (PNG, JPG o WebP).
                    </EmptyDescription>
                  ) : null}
                </EmptyHeader>
              </Empty>
            )}
          </CardContent>
        </Card>
      </div>

      <aside className="order-1 lg:sticky lg:top-4 lg:order-2">
        <ProjectStatusCard
          repository={repository}
          readiness={readiness}
          onAction={onAction}
        />
      </aside>
    </div>
  );
};

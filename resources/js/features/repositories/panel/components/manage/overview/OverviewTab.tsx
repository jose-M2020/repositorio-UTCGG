import { Badge } from '@/shared/components/ui';
import type { Repository } from '../../../../shared/types';
import { keywordList, presentText } from '../format';
import { ProjectStatusCard } from './ProjectStatusCard';

type OverviewTabProps = {
  repository: Repository;
};

type Fact = {
  label: string;
  value: string;
};

const factsFor = (repository: Repository): Fact[] => {
  const facts: Fact[] = [];
  const career = presentText(repository.career_name);
  const extraCareers = (repository.additional_careers ?? [])
    .map((careerItem) => presentText(careerItem.name))
    .filter((name): name is string => name !== null);
  const level = presentText(repository.academic_degree_name);
  const generation = presentText(repository.generation);
  const company = repository.company;
  const companyName = presentText(company?.name);
  const plan = repository.in_plan ? presentText(repository.curriculum?.name) : null;

  if (career) {
    facts.push({ label: 'Carrera', value: career });
  }

  if (extraCareers.length > 0) {
    facts.push({ label: 'Carreras adicionales', value: extraCareers.join(', ') });
  }

  if (plan) {
    facts.push({ label: 'Plan', value: plan });
  }

  if (level) {
    facts.push({ label: 'Nivel', value: level });
  }

  if (generation) {
    facts.push({ label: 'Generación', value: generation });
  }

  if (companyName) {
    facts.push({ label: 'Empresa', value: companyName });
  }

  const companyFacts: Array<[string, string | null | undefined]> = [
    ['RFC', company?.rfc],
    ['Sector', company?.sector],
    ['Teléfono', company?.phone],
    ['Correo', company?.email],
    ['Dirección', company?.address?.formatted],
  ];

  for (const [label, value] of companyFacts) {
    const present = presentText(value);

    if (present) {
      facts.push({ label, value: present });
    }
  }

  return facts;
};

export const OverviewTab = ({ repository }: OverviewTabProps) => {
  const description = presentText(repository.description);
  const keywords = keywordList(repository.keywords);
  const facts = factsFor(repository);
  const images = repository.image_urls ?? [];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div className="order-2 space-y-6 lg:order-1">
        {description ? (
          <section className="space-y-2">
            <h2 className="text-sm font-medium text-foreground">Descripción</h2>
            <p className="max-w-3xl text-sm leading-6 whitespace-pre-line text-foreground">
              {description}
            </p>
          </section>
        ) : null}

        {keywords.length > 0 ? (
          <section className="space-y-2">
            <h2 className="text-sm font-medium text-foreground">Palabras clave</h2>
            <ul className="flex flex-wrap gap-2">
              {keywords.map((keyword) => (
                <li key={keyword}>
                  <Badge variant="secondary" className="max-w-full">
                    <span className="truncate">{keyword}</span>
                  </Badge>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {images.length > 0 ? (
          <section className="space-y-2">
            <h2 className="text-sm font-medium text-foreground">Imágenes</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {images.map((url, index) => (
                <li key={`${url}-${index}`} className="overflow-hidden rounded-lg border border-border">
                  <img
                    src={url}
                    alt={`${repository.title}, imagen ${index + 1}`}
                    className="h-40 w-full object-cover"
                  />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {facts.length > 0 ? (
          <section>
            <h2 className="sr-only">Datos del proyecto</h2>
            <dl className="divide-y divide-border rounded-xl border border-border">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="grid gap-1 px-3 py-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-baseline"
                >
                  <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                  <dd className="text-sm text-foreground">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}
      </div>

      <aside className="order-1 lg:sticky lg:top-4 lg:order-2">
        <ProjectStatusCard repository={repository} />
      </aside>
    </div>
  );
};

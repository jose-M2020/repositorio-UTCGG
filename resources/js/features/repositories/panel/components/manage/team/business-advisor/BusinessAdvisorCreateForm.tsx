import { Form } from '@inertiajs/react';
import { Building2Icon } from 'lucide-react';
import { store as storeAssignment } from '@/actions/App/Http/Controllers/RepositoryBusinessAdvisorController';
import { InputField } from '@/shared/components/form';
import { Button, Input } from '@/shared/components/ui';
import type {
  CatalogAdvisorHit,
  CatalogCompanyHit,
  CompanyDuplicateHit,
  DraftAdvisor,
  PanelMode,
  PersonDuplicateHit,
} from '../../../../types/businessAdvisor';

type BusinessAdvisorCreateFormProps = {
  repositorySlug: string;
  mode: Extract<PanelMode, 'create' | 'change'>;
  selectedAdvisor: CatalogAdvisorHit | null;
  selectedCompany: CatalogCompanyHit | null;
  companyQuery: string;
  onCompanyQueryChange: (value: string) => void;
  companyHits: CatalogCompanyHit[];
  draftAdvisor: DraftAdvisor;
  onDraftAdvisorChange: <K extends keyof DraftAdvisor>(
    key: K,
    value: DraftAdvisor[K],
  ) => void;
  draftCompanyName: string;
  onDraftCompanyNameChange: (value: string) => void;
  draftCompanyRfc: string;
  onDraftCompanyRfcChange: (value: string) => void;
  personDuplicates: PersonDuplicateHit[];
  companyDuplicateHits: CompanyDuplicateHit[];
  dismissedDuplicates: boolean;
  onDismissDuplicates: () => void;
  onReusePersonDuplicate: (hit: PersonDuplicateHit) => void;
  onSelectCompany: (company: CatalogCompanyHit) => void;
  onClearSelectedCompany: () => void;
  onCancel: () => void;
  onSuccess: () => void;
};

export const BusinessAdvisorCreateForm = ({
  repositorySlug,
  mode,
  selectedAdvisor,
  selectedCompany,
  companyQuery,
  onCompanyQueryChange,
  companyHits,
  draftAdvisor,
  onDraftAdvisorChange,
  draftCompanyName,
  onDraftCompanyNameChange,
  draftCompanyRfc,
  onDraftCompanyRfcChange,
  personDuplicates,
  companyDuplicateHits,
  dismissedDuplicates,
  onDismissDuplicates,
  onReusePersonDuplicate,
  onSelectCompany,
  onClearSelectedCompany,
  onCancel,
  onSuccess,
}: BusinessAdvisorCreateFormProps) => {
  return (
    <Form
      {...storeAssignment.form(repositorySlug)}
      className="space-y-4"
      options={{ preserveScroll: true }}
      onSuccess={onSuccess}
    >
      {({ errors, processing }) => (
        <>
          {mode === 'change' && selectedAdvisor ? (
            <>
              <input
                type="hidden"
                name="existing_advisor_id"
                value={selectedAdvisor.id}
              />
              <p className="rounded-md bg-muted/50 px-3 py-2 text-sm">
                Actualizando afiliacion de{' '}
                <strong>{selectedAdvisor.full_name}</strong>. El proyecto usara
                los nuevos datos; los anteriores no se reescriben.
              </p>
            </>
          ) : null}

          {mode === 'create' ? (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <InputField
                  id="advisor_first_name"
                  name="advisor[first_name]"
                  label="Nombre"
                  required
                  value={draftAdvisor.first_name}
                  onChange={(event) =>
                    onDraftAdvisorChange('first_name', event.target.value)
                  }
                  error={errors['advisor.first_name']}
                />
                <InputField
                  id="advisor_last_name"
                  name="advisor[last_name]"
                  label="Apellido paterno"
                  required
                  value={draftAdvisor.last_name}
                  onChange={(event) =>
                    onDraftAdvisorChange('last_name', event.target.value)
                  }
                  error={errors['advisor.last_name']}
                />
                <InputField
                  id="advisor_second_last_name"
                  name="advisor[second_last_name]"
                  label="Apellido materno"
                  value={draftAdvisor.second_last_name}
                  onChange={(event) =>
                    onDraftAdvisorChange(
                      'second_last_name',
                      event.target.value,
                    )
                  }
                  error={errors['advisor.second_last_name']}
                />
              </div>

              {!dismissedDuplicates && personDuplicates.length > 0 ? (
                <div className="space-y-2 rounded-md border border-amber-500/40 bg-amber-500/5 p-3">
                  <p className="text-sm font-medium">¿Es alguien de estos?</p>
                  <p className="text-xs text-muted-foreground">
                    Coincidencias posibles. Puedes reutilizar o continuar con el
                    alta nueva.
                  </p>
                  <ul className="space-y-1">
                    {personDuplicates.map((hit) => (
                      <li key={hit.id}>
                        <button
                          type="button"
                          className="w-full rounded-md border px-3 py-2 text-left text-sm hover:bg-muted"
                          onClick={() => onReusePersonDuplicate(hit)}
                        >
                          <span className="font-medium">{hit.full_name}</span>
                          <span className="block text-muted-foreground">
                            {[hit.company_name, hit.reason, hit.strength]
                              .filter(Boolean)
                              .join(' · ')}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="text-xs text-muted-foreground underline"
                    onClick={onDismissDuplicates}
                  >
                    No es ninguna; continuar con alta nueva
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="space-y-2">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <Building2Icon className="size-3.5" />
              Empresa
            </p>
            {selectedCompany ? (
              <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
                <span>
                  {selectedCompany.name}
                  {selectedCompany.rfc ? ` · ${selectedCompany.rfc}` : ''}
                </span>
                <button
                  type="button"
                  className="text-muted-foreground underline"
                  onClick={onClearSelectedCompany}
                >
                  Cambiar
                </button>
                <input
                  type="hidden"
                  name="existing_company_id"
                  value={selectedCompany.id}
                />
              </div>
            ) : (
              <>
                <Input
                  value={companyQuery}
                  onChange={(event) =>
                    onCompanyQueryChange(event.target.value)
                  }
                  placeholder="Buscar empresa (min. 3 caracteres) o escribe una nueva abajo"
                  aria-label="Buscar empresa"
                />
                {companyHits.length > 0 ? (
                  <ul className="max-h-40 overflow-y-auto rounded-md border">
                    {companyHits.map((hit) => (
                      <li key={hit.id}>
                        <button
                          type="button"
                          className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                          onClick={() => onSelectCompany(hit)}
                        >
                          {hit.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    id="company_name"
                    name="company[name]"
                    label="Nombre de empresa nueva"
                    value={draftCompanyName}
                    onChange={(event) =>
                      onDraftCompanyNameChange(event.target.value)
                    }
                    error={errors['company.name']}
                  />
                  <InputField
                    id="company_rfc"
                    name="company[rfc]"
                    label="RFC (opcional)"
                    value={draftCompanyRfc}
                    onChange={(event) =>
                      onDraftCompanyRfcChange(event.target.value)
                    }
                    error={errors['company.rfc']}
                  />
                </div>
                {companyDuplicateHits.length > 0 ? (
                  <div className="space-y-1 rounded-md border p-2 text-sm">
                    <p className="font-medium">Empresas similares</p>
                    {companyDuplicateHits.map((hit) => (
                      <button
                        key={hit.id}
                        type="button"
                        className="block w-full rounded px-2 py-1 text-left hover:bg-muted"
                        onClick={() =>
                          onSelectCompany({
                            id: hit.id,
                            name: hit.name,
                            rfc: hit.rfc,
                            sector: null,
                          })
                        }
                      >
                        {hit.name}
                        {hit.rfc ? ` · ${hit.rfc}` : ''}
                      </button>
                    ))}
                  </div>
                ) : null}
              </>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <InputField
              id="affiliation_email"
              name="affiliation[email]"
              label="Correo de contacto"
              type="email"
              value={draftAdvisor.email}
              onChange={(event) =>
                onDraftAdvisorChange('email', event.target.value)
              }
              error={errors['affiliation.email']}
            />
            <InputField
              id="affiliation_phone"
              name="affiliation[phone]"
              label="Telefono"
              value={draftAdvisor.phone}
              onChange={(event) =>
                onDraftAdvisorChange('phone', event.target.value)
              }
              error={errors['affiliation.phone']}
            />
            <InputField
              id="affiliation_job_title"
              name="affiliation[job_title]"
              label="Puesto"
              error={errors['affiliation.job_title']}
            />
            <InputField
              id="affiliation_department"
              name="affiliation[department]"
              label="Area / departamento"
              error={errors['affiliation.department']}
            />
          </div>

          <input type="hidden" name="is_primary" value="1" />
          <input type="hidden" name="send_confirmation" value="1" />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
            <Button type="submit" disabled={processing}>
              {processing ? 'Guardando...' : 'Adjuntar al proyecto'}
            </Button>
          </div>
        </>
      )}
    </Form>
  );
};

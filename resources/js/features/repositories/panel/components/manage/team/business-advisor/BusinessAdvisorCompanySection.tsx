import { useState } from 'react';
import { SelectionList } from '@/shared/components';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
} from '@/shared/components/ui';
import { MIN_CATALOG_QUERY } from '../../../../constants/businessAdvisor';
import type {
  CatalogCompanyHit,
  CompanyDuplicateHit,
} from '../../../../types/api';
import { FormSection } from './FormSection';
import { NewCompanyFields } from './NewCompanyFields';

type BusinessAdvisorCompanySectionProps = {
  selectedCompany: CatalogCompanyHit | null;
  companyQuery: string;
  onCompanyQueryChange: (value: string) => void;
  companyHits: CatalogCompanyHit[];
  onSelectCompany: (company: CatalogCompanyHit) => void;
  onClearSelectedCompany: () => void;
  draftCompanyName: string;
  onDraftCompanyNameChange: (value: string) => void;
  draftCompanyRfc: string;
  onDraftCompanyRfcChange: (value: string) => void;
  companyDuplicateHits: CompanyDuplicateHit[];
  errors: Partial<Record<string, string>>;
};

const companyMeta = (company: { rfc: string | null; sector?: string | null }) =>
  [company.rfc, company.sector].filter(Boolean).join(' · ');

export const BusinessAdvisorCompanySection = ({
  selectedCompany,
  companyQuery,
  onCompanyQueryChange,
  companyHits,
  onSelectCompany,
  onClearSelectedCompany,
  draftCompanyName,
  onDraftCompanyNameChange,
  draftCompanyRfc,
  onDraftCompanyRfcChange,
  companyDuplicateHits,
  errors,
}: BusinessAdvisorCompanySectionProps) => {
  const [creating, setCreating] = useState(false);
  const hasQuery = companyQuery.trim().length >= MIN_CATALOG_QUERY;

  const pickExisting = (company: CatalogCompanyHit) => {
    setCreating(false);
    onSelectCompany(company);
  };

  const backToSearch = () => {
    setCreating(false);
    onDraftCompanyNameChange('');
    onDraftCompanyRfcChange('');
  };

  let content;

  if (selectedCompany) {
    const meta = companyMeta(selectedCompany);

    content = (
      <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {selectedCompany.name}
          </p>
          {meta ? (
            <p className="truncate text-xs text-muted-foreground">{meta}</p>
          ) : null}
        </div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={onClearSelectedCompany}
        >
          Cambiar
        </Button>
        <input
          type="hidden"
          name="existing_company_id"
          value={selectedCompany.id}
        />
      </div>
    );
  } else if (creating) {
    content = (
      <>
        <NewCompanyFields
          name={draftCompanyName}
          onNameChange={onDraftCompanyNameChange}
          rfc={draftCompanyRfc}
          onRfcChange={onDraftCompanyRfcChange}
          errors={errors}
          afterName={
            companyDuplicateHits.length > 0 ? (
              <Alert>
                <AlertTitle>Empresas parecidas</AlertTitle>
                <AlertDescription>
                  Si es alguna de estas, elígela para no duplicarla.
                </AlertDescription>
                <ul className="col-span-full mt-2 space-y-1">
                  {companyDuplicateHits.map((hit) => (
                    <li key={hit.id}>
                      <button
                        type="button"
                        className="w-full rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-muted"
                        onClick={() =>
                          pickExisting({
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
                    </li>
                  ))}
                </ul>
              </Alert>
            ) : null
          }
        />
        <Button
          type="button"
          variant="link"
          size="sm"
          className="self-start px-0"
          onClick={backToSearch}
        >
          Buscar una empresa existente
        </Button>
      </>
    );
  } else {
    content = (
      <>
        <SelectionList
          label="Empresas del catálogo"
          items={companyHits}
          getId={(company) => company.id}
          renderItem={(company) => {
            const meta = companyMeta(company);

            return (
              <span className="block min-w-0">
                <span className="block truncate text-sm font-medium text-foreground">
                  {company.name}
                </span>
                {meta ? (
                  <span className="block truncate text-xs text-muted-foreground">
                    {meta}
                  </span>
                ) : null}
              </span>
            );
          }}
          searchPlaceholder="Buscar empresa (mín. 3 caracteres)"
          onSearchChange={onCompanyQueryChange}
          emptyText={
            hasQuery
              ? 'Sin coincidencias. Regístrala como empresa nueva.'
              : `Escribe al menos ${MIN_CATALOG_QUERY} caracteres para buscar.`
          }
          selectedIds={[]}
          onSelectedChange={(ids) => {
            const company = companyHits.find((hit) => hit.id === ids[0]);

            if (company) {
              pickExisting(company);
            }
          }}
          stickySearch={false}
        />
        {errors['company.name'] ? (
          <p role="alert" className="text-sm text-destructive">
            {errors['company.name']}
          </p>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => setCreating(true)}
        >
          Empresa nueva
        </Button>
      </>
    );
  }

  return (
    <FormSection
      title="Empresa donde trabaja"
      description="Elige una empresa del catálogo o registra una nueva."
    >
      <div className="flex flex-col gap-3">{content}</div>
    </FormSection>
  );
};

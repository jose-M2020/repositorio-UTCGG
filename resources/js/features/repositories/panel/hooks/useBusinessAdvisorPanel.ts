import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { store as storeAssignment } from '@/actions/App/Http/Controllers/RepositoryBusinessAdvisorController';
import {
  duplicates as advisorDuplicates,
  search as searchAdvisors,
} from '@/routes/business-advisors';
import {
  duplicates as companyDuplicates,
  search as searchCompanies,
} from '@/routes/companies';
import { postJson } from '@/shared/lib/csrf';
import type { DraftAdvisor, PanelMode } from '../types/businessAdvisor';
import {
  EMPTY_DRAFT_ADVISOR,
  MIN_CATALOG_QUERY,
} from '../constants/businessAdvisor';
import type {
  CatalogAdvisorHit,
  CatalogCompanyHit,
  CompanyDuplicateHit,
  PersonDuplicateHit,
} from '../types/api';

const fetchJson = async <T>(url: string): Promise<T> => {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
    credentials: 'same-origin',
  });

  if (!response.ok) {
    throw new Error('No se pudo completar la busqueda.');
  }

  return (await response.json()) as T;
};

type UseBusinessAdvisorPanelOptions = {
  repositorySlug: string;
  canSearch: boolean;
  canCreate: boolean;
};

export const useBusinessAdvisorPanel = ({
  repositorySlug,
  canSearch,
  canCreate,
}: UseBusinessAdvisorPanelOptions) => {
  const [mode, setMode] = useState<PanelMode>('idle');
  const [advisorQuery, setAdvisorQuery] = useState('');
  const [companyQuery, setCompanyQuery] = useState('');
  const [advisorHits, setAdvisorHits] = useState<CatalogAdvisorHit[]>([]);
  const [companyHits, setCompanyHits] = useState<CatalogCompanyHit[]>([]);
  const [selectedAdvisor, setSelectedAdvisor] =
    useState<CatalogAdvisorHit | null>(null);
  const [selectedCompany, setSelectedCompany] =
    useState<CatalogCompanyHit | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [draftAdvisor, setDraftAdvisor] =
    useState<DraftAdvisor>(EMPTY_DRAFT_ADVISOR);
  const [draftCompanyName, setDraftCompanyName] = useState('');
  const [draftCompanyRfc, setDraftCompanyRfc] = useState('');
  const [personDuplicates, setPersonDuplicates] = useState<
    PersonDuplicateHit[]
  >([]);
  const [companyDuplicateHits, setCompanyDuplicateHits] = useState<
    CompanyDuplicateHit[]
  >([]);
  const [dismissedDuplicates, setDismissedDuplicates] = useState(false);

  useEffect(() => {
    if (!canSearch || advisorQuery.trim().length < MIN_CATALOG_QUERY) {
      setAdvisorHits([]);
      return;
    }

    const timeout = window.setTimeout(async () => {
      try {
        setSearchError(null);
        const payload = await fetchJson<{ data: CatalogAdvisorHit[] }>(
          searchAdvisors.url({ query: { q: advisorQuery } }),
        );
        setAdvisorHits(payload.data);
      } catch (error) {
        setSearchError(
          error instanceof Error ? error.message : 'Error al buscar asesores',
        );
      }
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [advisorQuery, canSearch]);

  useEffect(() => {
    if (!canSearch || companyQuery.trim().length < MIN_CATALOG_QUERY) {
      setCompanyHits([]);
      return;
    }

    const timeout = window.setTimeout(async () => {
      try {
        setSearchError(null);
        const payload = await fetchJson<{ data: CatalogCompanyHit[] }>(
          searchCompanies.url({ query: { q: companyQuery } }),
        );
        setCompanyHits(payload.data);
      } catch (error) {
        setSearchError(
          error instanceof Error ? error.message : 'Error al buscar empresas',
        );
      }
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [companyQuery, canSearch]);

  useEffect(() => {
    if (mode !== 'create' || !canCreate) {
      setPersonDuplicates([]);
      return;
    }

    if (
      draftAdvisor.first_name.trim().length < 2 ||
      draftAdvisor.last_name.trim().length < 2
    ) {
      setPersonDuplicates([]);
      return;
    }

    const timeout = window.setTimeout(async () => {
      try {
        const payload = await postJson<{ data: PersonDuplicateHit[] }>(
          advisorDuplicates.url(),
          {
            first_name: draftAdvisor.first_name,
            last_name: draftAdvisor.last_name,
            second_last_name: draftAdvisor.second_last_name || null,
            email: draftAdvisor.email || null,
            phone: draftAdvisor.phone || null,
            company_id: selectedCompany?.id ?? null,
          },
        );
        setPersonDuplicates(payload.data);
        setDismissedDuplicates(false);
      } catch {
        setPersonDuplicates([]);
      }
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [mode, canCreate, draftAdvisor, selectedCompany?.id]);

  useEffect(() => {
    if (
      mode !== 'create' ||
      selectedCompany ||
      draftCompanyName.trim().length < 3
    ) {
      setCompanyDuplicateHits([]);
      return;
    }

    const timeout = window.setTimeout(async () => {
      try {
        const payload = await postJson<{ data: CompanyDuplicateHit[] }>(
          companyDuplicates.url(),
          {
            name: draftCompanyName,
            rfc: draftCompanyRfc || null,
          },
        );
        setCompanyDuplicateHits(payload.data);
      } catch {
        setCompanyDuplicateHits([]);
      }
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [mode, selectedCompany, draftCompanyName, draftCompanyRfc]);

  const closePanel = () => setMode('idle');

  const openSearch = () => setMode('search');

  const openCreate = () => {
    setSelectedAdvisor(null);
    setSelectedCompany(null);
    setMode('create');
  };

  const openChange = (advisor: CatalogAdvisorHit) => {
    setSelectedAdvisor(advisor);
    setMode('change');
  };

  const handleSelectExisting = (hit: CatalogAdvisorHit) => {
    if (!hit.affiliation_id) {
      setSelectedAdvisor(hit);
      setMode('change');
      return;
    }

    router.post(
      storeAssignment.url(repositorySlug),
      {
        existing_affiliation_id: hit.affiliation_id,
        is_primary: true,
        send_confirmation: true,
      },
      { preserveScroll: true },
    );
    setMode('idle');
  };

  const selectCompany = (company: CatalogCompanyHit) => {
    setSelectedCompany(company);
    setCompanyQuery('');
    setCompanyHits([]);
    setDraftCompanyName('');
    setCompanyDuplicateHits([]);
  };

  const clearSelectedCompany = () => setSelectedCompany(null);

  const reusePersonDuplicate = (hit: PersonDuplicateHit) => {
    setSelectedAdvisor({
      id: hit.id,
      full_name: hit.full_name,
      job_title: null,
      company_name: hit.company_name,
      email_masked: null,
      affiliation_id: null,
    });
    setMode('change');
  };

  const updateDraftAdvisor = <K extends keyof DraftAdvisor>(
    key: K,
    value: DraftAdvisor[K],
  ) => {
    setDraftAdvisor((current) => ({ ...current, [key]: value }));
  };

  return {
    mode,
    setMode,
    advisorQuery,
    setAdvisorQuery,
    companyQuery,
    setCompanyQuery,
    advisorHits,
    companyHits,
    selectedAdvisor,
    selectedCompany,
    searchError,
    draftAdvisor,
    draftCompanyName,
    setDraftCompanyName,
    draftCompanyRfc,
    setDraftCompanyRfc,
    personDuplicates,
    companyDuplicateHits,
    dismissedDuplicates,
    setDismissedDuplicates,
    closePanel,
    openSearch,
    openCreate,
    openChange,
    handleSelectExisting,
    selectCompany,
    clearSelectedCompany,
    reusePersonDuplicate,
    updateDraftAdvisor,
  };
};

import { router, usePage } from '@inertiajs/react';
import { showByUser } from '@/actions/App/Http/Controllers/RepositoryController';

export const MANAGE_TABS = {
  OVERVIEW: 'overview',
  TEAM: 'team',
  FILES: 'files',
  SETTINGS: 'settings',
} as const;

export type ManageTab = (typeof MANAGE_TABS)[keyof typeof MANAGE_TABS];

const TAB_VALUES = new Set<string>(Object.values(MANAGE_TABS));

const tabFromUrl = (url: string): ManageTab => {
  const query = url.split('?')[1]?.split('#')[0] ?? '';
  const value = new URLSearchParams(query).get('tab');

  if (value && TAB_VALUES.has(value)) {
    return value as ManageTab;
  }

  return MANAGE_TABS.OVERVIEW;
};

export const useManageTab = (slug: string) => {
  const { url } = usePage();
  const tab = tabFromUrl(url);

  const handleTabChange = (next: string) => {
    if (!TAB_VALUES.has(next) || next === tab) {
      return;
    }

    router.get(
      showByUser.url(slug, { query: { tab: next } }),
      {},
      {
        preserveState: true,
        preserveScroll: true,
        replace: true,
      },
    );
  };

  return { tab, handleTabChange };
};

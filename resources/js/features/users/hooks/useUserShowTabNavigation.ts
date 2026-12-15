import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { show } from '@/actions/App/Http/Controllers/UserController';
import { userShowTabOnlyProps } from '../components/show/tabs/registry';
import type { UserShowTab, UserShowTabId } from '../types/show';

type UseUserShowTabNavigationArgs = {
  userId: number;
  tabs: UserShowTab[];
  activeTab: UserShowTabId;
};

export const useUserShowTabNavigation = ({
  userId,
  tabs,
  activeTab,
}: UseUserShowTabNavigationArgs) => {
  const [section, setSection] = useState<UserShowTabId>(activeTab);
  const [mountedTabs, setMountedTabs] = useState(
    () => new Set<UserShowTabId>([activeTab]),
  );

  const validTabIds = new Set(tabs.map((tab) => tab.id));
  const resolvedSection = validTabIds.has(section) ? section : (tabs[0]?.id ?? 'summary');

  useEffect(() => {
    setSection(activeTab);
    setMountedTabs((previous) => {
      if (previous.has(activeTab)) {
        return previous;
      }
      const next = new Set(previous);
      next.add(activeTab);
      return next;
    });
  }, [activeTab]);

  const handleTabChange = (next: string | null) => {
    if (!next || !validTabIds.has(next as UserShowTabId)) {
      return;
    }

    const tab = next as UserShowTabId;
    setSection(tab);
    setMountedTabs((previous) => {
      if (previous.has(tab)) {
        return previous;
      }
      const nextMounted = new Set(previous);
      nextMounted.add(tab);
      return nextMounted;
    });

    router.get(
      show.url(userId),
      { tab },
      {
        only: userShowTabOnlyProps(tab),
        preserveState: true,
        preserveScroll: true,
        replace: true,
      },
    );
  };

  return {
    resolvedSection,
    mountedTabs,
    handleTabChange,
  };
};

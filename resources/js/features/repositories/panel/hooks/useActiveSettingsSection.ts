import { useEffect, useRef, useState } from 'react';
import {
  SETTINGS_SECTIONS,
  scrollToSettingsSection,
  settingsSectionDomId,
  type SettingsSectionId,
} from '../constants/settingsSections';

/** While the smooth scroll from a nav click runs, the clicked section wins. */
const CLICK_LOCK_MS = 800;

/**
 * Scroll-spy for the settings nav. Short sections at the end may only be
 * marked when clicked, which is expected for this pattern.
 */
export const useActiveSettingsSection = (enabled: boolean) => {
  const [current, setCurrent] = useState<SettingsSectionId>('general');
  const lockedUntil = useRef(0);

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lockedUntil.current) {
          return;
        }

        const visible = entries.find((entry) => entry.isIntersecting);

        if (visible) {
          setCurrent(
            visible.target.id.replace('settings-', '') as SettingsSectionId,
          );
        }
      },
      { rootMargin: '-20% 0px -60% 0px' },
    );

    for (const section of SETTINGS_SECTIONS) {
      const element = document.getElementById(settingsSectionDomId(section.id));

      if (element) {
        observer.observe(element);
      }
    }

    return () => observer.disconnect();
  }, [enabled]);

  const select = (id: SettingsSectionId) => {
    lockedUntil.current = Date.now() + CLICK_LOCK_MS;
    setCurrent(id);
    scrollToSettingsSection(id);
  };

  return { current, select };
};

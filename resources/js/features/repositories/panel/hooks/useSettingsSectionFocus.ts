import { useEffect, useState } from 'react';
import {
  scrollToSettingsSection,
  type SettingsSectionId,
} from '../components/manage/settings/settingsSections';

type Options = {
  active: boolean;
  focusSection: SettingsSectionId | null;
  onFocusHandled: () => void;
};

/**
 * Scrolls to a requested section once the Configuración tab is visible
 * (e.g. from the header's "Editar datos"). Returns whether General should
 * focus its first field.
 */
export const useSettingsSectionFocus = ({
  active,
  focusSection,
  onFocusHandled,
}: Options): boolean => {
  const [focusGeneral, setFocusGeneral] = useState(false);

  useEffect(() => {
    if (!active || !focusSection) {
      return;
    }

    // Wait one frame so the panel is visible before scrolling.
    const frame = requestAnimationFrame(() => {
      scrollToSettingsSection(focusSection);
      setFocusGeneral(focusSection === 'general');
      onFocusHandled();
    });

    return () => cancelAnimationFrame(frame);
  }, [active, focusSection]);

  return focusGeneral;
};

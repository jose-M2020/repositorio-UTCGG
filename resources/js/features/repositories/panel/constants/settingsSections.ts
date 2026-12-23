export const SETTINGS_SECTIONS = [
  { id: 'general', label: 'General' },
  { id: 'academic', label: 'Ficha académica' },
  { id: 'careers', label: 'Carreras adicionales' },
  { id: 'visibility', label: 'Visibilidad' },
  { id: 'danger', label: 'Zona peligrosa' },
] as const;

export type SettingsSectionId = (typeof SETTINGS_SECTIONS)[number]['id'];

export const settingsSectionDomId = (id: SettingsSectionId) => `settings-${id}`;

export const scrollToSettingsSection = (id: SettingsSectionId) => {
  document
    .getElementById(settingsSectionDomId(id))
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

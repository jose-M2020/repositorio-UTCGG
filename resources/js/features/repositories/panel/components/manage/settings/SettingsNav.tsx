import { cn } from 'cn';
import {
  SETTINGS_SECTIONS,
  settingsSectionDomId,
  type SettingsSectionId,
} from '../../../constants/settingsSections';

type SettingsNavProps = {
  current: SettingsSectionId;
  onSelect: (id: SettingsSectionId) => void;
};

export const SettingsNav = ({ current, onSelect }: SettingsNavProps) => (
  <nav aria-label="Secciones de configuración" className="lg:sticky lg:top-4">
    <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible">
      {SETTINGS_SECTIONS.map((section) => {
        const isCurrent = current === section.id;

        return (
          <li key={section.id} className="shrink-0">
            <a
              href={`#${settingsSectionDomId(section.id)}`}
              aria-current={isCurrent ? 'location' : undefined}
              onClick={(event) => {
                event.preventDefault();
                onSelect(section.id);
              }}
              className={cn(
                'flex items-center rounded-lg px-3 py-2 text-sm transition-colors lg:rounded-l-none lg:border-l-2',
                isCurrent
                  ? 'bg-accent/40 font-medium text-accent-foreground lg:border-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground lg:border-transparent',
                section.id === 'danger' &&
                  !isCurrent &&
                  'hover:text-destructive',
              )}
            >
              {section.label}
            </a>
          </li>
        );
      })}
    </ul>
  </nav>
);

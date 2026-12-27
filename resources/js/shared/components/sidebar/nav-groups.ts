import {
  BookOpen,
  BriefcaseBusiness,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  FolderKanban,
  GraduationCap,
  Layers,
  ListChecks,
  School,
  Scale,
  Settings2,
  ShieldCheck,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { index as academicCalendar } from '@/actions/App/Http/Controllers/AcademicCalendarController';
import { index as academicPeriods } from '@/actions/App/Http/Controllers/AcademicPeriodController';
import { index as careers } from '@/actions/App/Http/Controllers/CareerController';
import { index as cohortAdvance } from '@/actions/App/Http/Controllers/CohortAdvanceController';
import { index as educationLevels } from '@/actions/App/Http/Controllers/EducationLevelController';
import { index as projectPeriods } from '@/actions/App/Http/Controllers/ProjectPeriodController';
import { index as projectTypes } from '@/actions/App/Http/Controllers/ProjectTypeController';
import { mine } from '@/actions/App/Http/Controllers/RepositoryController';
import { index as roles } from '@/actions/App/Http/Controllers/RoleController';
import { index as users } from '@/actions/App/Http/Controllers/UserController';
import {
  AUTH_ABILITIES,
  type Auth,
  type AuthAbilityKey,
} from '@/features/auth';
import { pending as businessAdvisorsPending } from '@/routes/business-advisors';
import { index as privacyRequests } from '@/routes/business-advisors/privacy-requests';

export type NavLink = {
  title: string;
  url: string;
  icon: LucideIcon;
  /** Other path prefixes that belong to this destination. */
  relatedPaths?: string[];
};

export type NavGroup = {
  id: string;
  /** Heading of the group; the first one goes without it. */
  title?: string;
  /** Shown on the collapsible trigger of a titled group. */
  icon?: LucideIcon;
  items: NavLink[];
};

type GatedNavLink = NavLink & {
  /** Any of these abilities shows the link. */
  abilities: AuthAbilityKey[];
};

type GatedNavGroup = Omit<NavGroup, 'items'> & { items: GatedNavLink[] };

/** Ordered by how often each area is used, not by module. */
const GATED_GROUPS: GatedNavGroup[] = [
  {
    id: 'academic-cycle',
    title: 'Ciclo académico',
    icon: CalendarClock,
    items: [
      {
        title: 'Calendario académico',
        url: academicCalendar.url(),
        icon: CalendarDays,
        abilities: [AUTH_ABILITIES.ACADEMIC_CALENDAR_VIEW],
      },
      {
        title: 'Periodos escolares',
        url: academicPeriods.url(),
        icon: School,
        abilities: [AUTH_ABILITIES.ACADEMIC_PERIODS_MANAGE],
      },
      {
        title: 'Avance de cohorte',
        url: cohortAdvance.url(),
        icon: ListChecks,
        abilities: [
          AUTH_ABILITIES.TERMS_ADVANCE,
          AUTH_ABILITIES.TERMS_ADVANCE_ANY,
          AUTH_ABILITIES.TERMS_IMPORT,
        ],
      },
      {
        title: 'Periodos de proyecto',
        url: projectPeriods.url(),
        icon: CalendarRange,
        abilities: [AUTH_ABILITIES.PROJECT_PERIODS_VIEW],
      },
    ],
  },
  {
    id: 'people',
    title: 'Personas y empresas',
    icon: UsersRound,
    items: [
      {
        title: 'Usuarios',
        url: users.url(),
        icon: Users,
        abilities: [AUTH_ABILITIES.USERS_VIEW],
      },
      {
        title: 'Asesores empresariales',
        url: businessAdvisorsPending.url(),
        icon: BriefcaseBusiness,
        abilities: [AUTH_ABILITIES.BUSINESS_ADVISORS_VERIFY],
      },
      {
        title: 'Solicitudes ARCO',
        url: privacyRequests.url(),
        icon: Scale,
        abilities: [AUTH_ABILITIES.BUSINESS_ADVISORS_PRIVACY_REQUESTS],
      },
    ],
  },
  {
    id: 'configuration',
    title: 'Configuración',
    icon: Settings2,
    items: [
      {
        title: 'Carreras',
        url: careers.url(),
        icon: GraduationCap,
        abilities: [AUTH_ABILITIES.CAREERS_VIEW],
      },
      {
        title: 'Tipos de proyecto',
        url: projectTypes.url(),
        icon: Layers,
        abilities: [AUTH_ABILITIES.PROJECT_TYPES_VIEW],
      },
      {
        title: 'Niveles educativos',
        url: educationLevels.url(),
        icon: BookOpen,
        abilities: [AUTH_ABILITIES.EDUCATION_LEVELS_VIEW],
      },
      {
        title: 'Roles y permisos',
        url: roles.url(),
        icon: ShieldCheck,
        abilities: [AUTH_ABILITIES.ROLES_VIEW],
      },
    ],
  },
];

/** Abilities that list projects beyond the user's own. */
const WIDER_PROJECT_ABILITIES: AuthAbilityKey[] = [
  AUTH_ABILITIES.REPOSITORIES_VIEW_ADVISED,
  AUTH_ABILITIES.REPOSITORIES_VIEW_CAREER,
  AUTH_ABILITIES.REPOSITORIES_VIEW_ANY,
];

export const projectsNavTitle = (auth: Auth) =>
  WIDER_PROJECT_ABILITIES.some((ability) => auth.abilities[ability])
    ? 'Proyectos'
    : 'Mis proyectos';

/** Destinations the user can open. Depends on abilities, never on role names. */
export const buildNavGroups = (auth: Auth): NavGroup[] => [
  {
    id: 'projects',
    items: [
      {
        title: projectsNavTitle(auth),
        url: mine.url(),
        icon: FolderKanban,
        relatedPaths: ['/repositories'],
      },
    ],
  },
  ...GATED_GROUPS.map(({ items, ...group }) => ({
    ...group,
    items: items.filter((item) =>
      item.abilities.some((ability) => auth.abilities[ability]),
    ),
  })).filter((group) => group.items.length > 0),
];

/** A sidebar only helps when there is more than one place to go. */
export const needsSidebar = (groups: NavGroup[]) =>
  groups.reduce((total, group) => total + group.items.length, 0) > 1;

export const isNavLinkActive = (currentUrl: string, link: NavLink) => {
  const currentPath = currentUrl.split(/[?#]/)[0] ?? currentUrl;

  return [link.url, ...(link.relatedPaths ?? [])].some(
    (path) => currentPath === path || currentPath.startsWith(`${path}/`),
  );
};

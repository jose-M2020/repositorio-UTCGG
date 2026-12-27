import { describe, expect, it } from 'vitest';
import {
  AUTH_ABILITIES,
  type Auth,
  type AuthAbilities,
  type AuthAbilityKey,
} from '@/features/auth';
import { buildNavGroups, isNavLinkActive, needsSidebar } from './nav-groups';

const authWith = (
  granted: AuthAbilityKey[],
  overrides: Partial<Auth> = {},
): Auth => ({
  user: null,
  abilities: Object.fromEntries(
    Object.values(AUTH_ABILITIES).map((key) => [key, granted.includes(key)]),
  ) as AuthAbilities,
  can_create_repository: false,
  ...overrides,
});

const titles = (auth: Auth) =>
  buildNavGroups(auth).flatMap((group) => group.items.map((i) => i.title));

describe('panel navigation', () => {
  it('should only offer the projects, without sidebar, when no ability opens another page', () => {
    const auth = authWith([AUTH_ABILITIES.REPOSITORIES_CREATE], {
      can_create_repository: true,
    });

    expect(titles(auth)).toEqual(['Mis proyectos']);
    expect(needsSidebar(buildNavGroups(auth))).toBe(false);
  });

  it('should show the sidebar as soon as one ability adds a destination', () => {
    const groups = buildNavGroups(
      authWith([AUTH_ABILITIES.ACADEMIC_CALENDAR_VIEW]),
    );

    expect(needsSidebar(groups)).toBe(true);
    expect(groups.map((group) => group.id)).toEqual([
      'projects',
      'academic-cycle',
    ]);
  });

  it.each([
    AUTH_ABILITIES.TERMS_ADVANCE,
    AUTH_ABILITIES.TERMS_ADVANCE_ANY,
    AUTH_ABILITIES.TERMS_IMPORT,
  ])('should offer the cohort advance with %s', (ability: AuthAbilityKey) => {
    expect(titles(authWith([ability]))).toContain('Avance de cohorte');
  });

  it.each([
    AUTH_ABILITIES.REPOSITORIES_VIEW_ADVISED,
    AUTH_ABILITIES.REPOSITORIES_VIEW_CAREER,
    AUTH_ABILITIES.REPOSITORIES_VIEW_ANY,
  ])('should not call the list "mine" with %s', (ability: AuthAbilityKey) => {
    expect(titles(authWith([ability]))).toEqual(['Proyectos']);
  });

  it('should keep the projects active while creating one', () => {
    const [projects] = buildNavGroups(authWith([]))[0].items;

    expect(isNavLinkActive('/repositories/create', projects)).toBe(true);
    expect(
      isNavLinkActive('/account/repositories/demo?tab=team', projects),
    ).toBe(true);
    expect(isNavLinkActive('/account/settings', projects)).toBe(false);
  });
});

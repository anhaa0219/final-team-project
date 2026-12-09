export type NavKey = 'menu' | 'simulation' | 'tests';

/** `href: null` renders the link as disabled ("coming soon"). */
export const NAV_LINKS: readonly { href: string | null; label: string; key: NavKey }[] = [
  { href: '/menu', label: 'Нүүр', key: 'menu' },
  { href: '/simulation', label: 'Симуляци', key: 'simulation' },
  { href: '/tests', label: '800 тест', key: 'tests' },
];

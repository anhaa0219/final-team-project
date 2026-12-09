export const NAV_LINKS = [
  { href: '/menu', label: 'Нүүр', key: 'menu' },
  { href: '/simulation', label: 'Симуляци', key: 'simulation' },
  { href: null, label: '800 тест', key: 'tests' },
] as const;

export type NavKey = (typeof NAV_LINKS)[number]['key'];

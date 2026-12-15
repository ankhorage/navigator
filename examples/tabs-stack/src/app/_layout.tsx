import { HeadlessTabsLayout } from '@ankhorage/navigator/tabs';

const routes = [
  {
    href: '/',
    label: 'Overview',
    name: '(overview)',
    visible: true,
  },
  {
    href: '/settings',
    label: 'Settings',
    name: 'settings',
    visible: true,
  },
] as const;
const presentations = { compact: 'bottom', expanded: 'bottom', medium: 'bottom' } as const;

export default function NavigatorLayout() {
  return <HeadlessTabsLayout presentations={presentations} routes={routes} />;
}

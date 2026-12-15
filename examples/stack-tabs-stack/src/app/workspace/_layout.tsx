import { HeadlessTabsLayout } from '@ankhorage/navigator/tabs';

const routes = [
  {
    href: '/workspace',
    label: 'Overview',
    name: '(overview)',
    visible: true,
  },
  {
    href: '/workspace/library',
    label: 'Library',
    name: 'library',
    visible: true,
  },
] as const;
const presentations = { compact: 'bottom', expanded: 'sidebar', medium: 'rail' } as const;

export default function NavigatorLayout() {
  return <HeadlessTabsLayout presentations={presentations} routes={routes} />;
}

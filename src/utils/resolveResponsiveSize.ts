import type { NavigatorResponsiveSize } from '@ankhorage/contracts/navigator';

/*** Classify one available width with Navigator's responsive breakpoints. */
export function resolveResponsiveSize(width: number): NavigatorResponsiveSize {
  if (width >= 1024) return 'expanded';
  if (width >= 768) return 'medium';
  return 'compact';
}

import type { HeadlessTabsIcon } from '../types/headlessTabs.js';

/*** Preserve portable route icon metadata for the presentation package that owns icon rendering. */
export function resolveNavigatorIcon(
  icon: HeadlessTabsIcon | undefined,
): HeadlessTabsIcon | undefined {
  return icon;
}

import { isMediaAssetReference, type MediaAssetReference } from '@ankhorage/contracts/media';

import type { HeadlessTabsIcon } from '../types/headlessTabs.js';

/*** Preserve portable route icon metadata for the presentation package that owns icon rendering. */
export function resolveNavigatorIcon(
  icon: HeadlessTabsIcon | undefined,
  iconSourceResolver?: NavigatorIconSourceResolver,
): HeadlessTabsIcon | undefined {
  if (
    iconSourceResolver !== undefined &&
    icon !== undefined &&
    'source' in icon &&
    isMediaAssetReference(icon.source)
  ) {
    return { ...icon, source: iconSourceResolver(icon.source) };
  }
  return icon;
}

/** Resolve one portable media reference through the consuming application's asset boundary. */
type NavigatorIconSourceResolver = (source: MediaAssetReference) => unknown;

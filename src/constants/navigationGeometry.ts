/***
 * Navigator-owned navigation chrome geometry in logical units (Ankhorage Design Geometry v1.0).
 * Heights are minimums that grow with content and font scaling; safe-area insets are added on top.
 */
export const NAVIGATION_GEOMETRY = {
  appBar: { iconLabelGap: 8, iconSize: 20, minHeight: 56 },
  bottomBar: { iconLabelGap: 4, iconSize: 24, minHeight: 56 },
  topTabs: { minHeight: 48 },
  rail: { iconLabelGap: 4, iconSize: 24, width: 88 },
  sidebar: { iconLabelGap: 8, iconSize: 20, itemMinHeight: 48, width: 280 },
  itemRadius: 8,
  borderWidth: 1,
  /** Effective target that stays valid for coarse, pen, mixed and unknown pointer input. */
  minTargetSize: 48,
} as const;

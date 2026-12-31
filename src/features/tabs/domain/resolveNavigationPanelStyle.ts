import { NAVIGATION_GEOMETRY } from '../../../constants/navigationGeometry.js';

/***
 * Resolve one navigation panel's size and safe-area padding. Each inset is consumed once here and
 * widens side panels, so it never shrinks their visual size.
 */
export function resolveNavigationPanelStyle({
  insets,
  presentation,
  collapsed = false,
}: {
  readonly insets: {
    readonly bottom: number;
    readonly left: number;
    readonly right: number;
    readonly top: number;
  };
  readonly presentation: 'bottom' | 'rail' | 'sidebar' | 'top';
  readonly collapsed?: boolean;
}) {
  const { bottom, left, right, top } = insets;
  if (presentation === 'bottom') {
    return { paddingBottom: bottom, paddingLeft: left, paddingRight: right };
  }
  if (presentation === 'top') {
    return { paddingLeft: left, paddingRight: right, paddingTop: top };
  }
  const { rail, sidebar } = NAVIGATION_GEOMETRY;
  const width = presentation === 'rail' || collapsed ? rail.width : sidebar.width;
  return {
    flexShrink: 0,
    minHeight: 0,
    paddingBottom: bottom,
    paddingLeft: left,
    paddingTop: top,
    width: width + left,
  };
}

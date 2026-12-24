import { Pressable, StyleSheet, Text } from 'react-native';

import type { ResolvedWorkspaceNavigationRoute } from '../../../../types/workspaceNavigation.js';
import type { WorkspaceNavigationAppearance } from '../../../../types/workspacePresentation.js';
import { NavigatorTabIcon } from '../../../tabs/adapters/inbound/NavigatorTabIcon.js';

/*** Render one sidebar or bottom-bar destination with its availability, icon, and active state. */
export function WorkspaceNavigationItem({
  appearance,
  onNavigate,
  orientation,
  route,
  showIcon,
}: {
  appearance: undefined | WorkspaceNavigationAppearance;
  orientation: 'horizontal' | 'vertical';
  route: ResolvedWorkspaceNavigationRoute;
  showIcon: boolean;
  onNavigate: (route: ResolvedWorkspaceNavigationRoute) => void;
}) {
  const color = resolveForeground(appearance, route.active);
  const vertical = orientation === 'vertical';

  return (
    <Pressable
      accessibilityLabel={route.label}
      accessibilityRole="link"
      accessibilityState={{ disabled: route.href === null, selected: route.selected }}
      disabled={route.href === null}
      style={[
        styles.item,
        vertical ? [styles.row, { marginLeft: route.depth * 16 }] : styles.tab,
        route.active ? { backgroundColor: appearance?.activeBackground ?? '#e5e7eb' } : null,
        route.href === null ? styles.disabled : null,
      ]}
      onPress={() => onNavigate(route)}
    >
      {showIcon && route.icon !== undefined ? (
        <NavigatorTabIcon color={color} icon={route.icon} />
      ) : null}
      <Text
        numberOfLines={vertical ? undefined : 1}
        style={[
          vertical ? null : styles.tabLabel,
          color === undefined ? null : { color },
          route.selected ? styles.selectedText : null,
        ]}
      >
        {route.label}
      </Text>
    </Pressable>
  );
}

/*** Prefer the active foreground for the selected branch, otherwise the surface foreground. */
function resolveForeground(appearance: undefined | WorkspaceNavigationAppearance, active: boolean) {
  return (active ? appearance?.activeForeground : undefined) ?? appearance?.foreground;
}

const styles = StyleSheet.create({
  item: { alignItems: 'center', borderRadius: 8, minHeight: 44 },
  row: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'flex-start',
    paddingHorizontal: 12,
  },
  tab: {
    flexGrow: 1,
    gap: 2,
    justifyContent: 'center',
    minWidth: 72,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  tabLabel: { fontSize: 12 },
  disabled: { opacity: 0.45 },
  selectedText: { fontWeight: '700' },
});

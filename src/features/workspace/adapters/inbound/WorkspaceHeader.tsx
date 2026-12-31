import { Pressable, StyleSheet, Text, View } from 'react-native';

import { NAVIGATION_GEOMETRY } from '../../../../constants/navigationGeometry.js';
import type { WorkspaceNavigationRoute } from '../../../../types/workspaceNavigation.js';
import type {
  WorkspaceBranding,
  WorkspaceTopBarAppearance,
} from '../../../../types/workspacePresentation.js';

import { WorkspaceBrand } from './WorkspaceBrand.js';

/*** Present the current page title, external exit, and compact menu action. */
export function WorkspaceHeader({
  active,
  appearance,
  branding,
  compact,
  exitLabel,
  menu,
  onExit,
  onOpenMenu,
  title,
}: {
  active: undefined | WorkspaceNavigationRoute;
  appearance: undefined | WorkspaceTopBarAppearance;
  branding: undefined | WorkspaceBranding;
  compact: boolean;
  exitLabel: string | undefined;
  menu: boolean;
  title: string;
  onExit: () => void;
  onOpenMenu: () => void;
}) {
  const text = appearance?.foreground === undefined ? null : { color: appearance.foreground };

  return (
    <View
      style={[
        styles.header,
        appearance?.background === undefined ? null : { backgroundColor: appearance.background },
        appearance?.divider === undefined ? null : { borderBottomColor: appearance.divider },
      ]}
    >
      {exitLabel ? (
        <Pressable accessibilityRole="button" style={styles.headerAction} onPress={onExit}>
          <Text style={[styles.headerActionText, text]}>{exitLabel}</Text>
        </Pressable>
      ) : null}
      {compact && branding ? <WorkspaceBrand branding={branding} title={title} /> : null}
      <WorkspaceHeading appearance={appearance} route={active} title={title} />
      {menu ? (
        <Pressable
          accessibilityLabel={`Open ${title} navigation`}
          accessibilityRole="button"
          style={styles.headerAction}
          onPress={onOpenMenu}
        >
          <Text style={[styles.headerActionText, text]}>Menu</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/*** Present the active destination's title and optional description. */
function WorkspaceHeading({
  appearance,
  route,
  title,
}: {
  appearance: undefined | WorkspaceTopBarAppearance;
  route: undefined | WorkspaceNavigationRoute;
  title: string;
}) {
  const text = appearance?.foreground === undefined ? null : { color: appearance.foreground };
  const muted =
    appearance?.mutedForeground === undefined ? null : { color: appearance.mutedForeground };

  return (
    <View style={styles.headerTitle}>
      <Text style={[styles.title, text]}>{route?.label ?? title}</Text>
      {route?.description ? (
        <Text style={[styles.description, muted]}>{route.description}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    borderBottomColor: '#d1d5db',
    borderBottomWidth: NAVIGATION_GEOMETRY.borderWidth,
    flexDirection: 'row',
    gap: 12,
    minHeight: NAVIGATION_GEOMETRY.appBar.minHeight,
    paddingHorizontal: 16,
  },
  headerAction: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: NAVIGATION_GEOMETRY.minTargetSize,
    minWidth: NAVIGATION_GEOMETRY.minTargetSize,
  },
  headerActionText: { fontSize: 14, fontWeight: '600' },
  headerTitle: { flex: 1, minWidth: 0 },
  title: { fontSize: 17, fontWeight: '700' },
  description: { color: '#4b5563' },
});

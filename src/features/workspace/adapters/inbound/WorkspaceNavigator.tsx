import { Slot } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NAVIGATION_GEOMETRY } from '../../../../constants/navigationGeometry.js';
import type { ResolvedWorkspaceNavigationRoute } from '../../../../types/workspaceNavigation.js';
import type {
  WorkspaceBranding,
  WorkspaceNavigationAppearance,
  WorkspaceNavigatorProps,
} from '../../../../types/workspacePresentation.js';
import { useContainerResponsiveSize } from '../../../../utils/useContainerResponsiveSize.js';
import { resolveWorkspaceNavigation } from '../../domain/resolveWorkspaceNavigation.js';

import { useWorkspaceActions } from './useWorkspaceActions.js';
import { WorkspaceBottomInset } from './WorkspaceBottomInset.js';
import { WorkspaceBrand } from './WorkspaceBrand.js';
import { WorkspaceHeader } from './WorkspaceHeader.js';
import { WorkspaceNavigationItem } from './WorkspaceNavigationItem.js';

/*** Render accessible, consumer-themeable workspace navigation around Expo Router page content. */
export function WorkspaceNavigator(props: WorkspaceNavigatorProps) {
  const { routes, activeRouteId, title, exit, presentation = {} } = props;
  const { background, branding, sidebar, topBar, showSidebarIcons = false } = presentation;
  const { size, onLayout } = useContainerResponsiveSize();
  const { menuOpen, setMenuOpen, navigate, leave } = useWorkspaceActions(props);
  const compact = size === 'compact';
  const compactMode = compact ? presentation.compactNavigation : undefined;
  const bottom = compactMode === 'bottom';
  const rootBottom = compactMode === 'root-bottom';
  const showMenu = compact && !bottom;
  const navigation = resolveWorkspaceNavigation(routes, activeRouteId);
  // A separately colored bottom inset is needed only when the chrome above or below it is themed.
  const splitInset =
    (compactMode !== undefined && compactMode !== 'menu') || topBar?.background !== undefined;
  const destinations = { navigation, title, onNavigate: navigate };
  const list = { ...destinations, appearance: sidebar, branding, showIcons: showSidebarIcons };
  const body = { ...list, background, compact, medium: size === 'medium' };

  return (
    <View style={styles.frame} onLayout={onLayout}>
      <SafeAreaView
        edges={splitInset ? ['top', 'left', 'right'] : undefined}
        style={[styles.root, tint(topBar?.background ?? background)]}
      >
        <WorkspaceHeader
          active={routes.find((route) => route.id === activeRouteId)}
          appearance={topBar}
          branding={branding}
          compact={compact}
          exitLabel={exit?.label}
          menu={showMenu}
          title={title}
          onExit={leave}
          onOpenMenu={() => setMenuOpen(true)}
        />
        <WorkspaceBody {...body} />
        {showMenu && menuOpen ? (
          <WorkspaceNavigationOverlay {...list} onClose={() => setMenuOpen(false)} />
        ) : null}
      </SafeAreaView>
      {splitInset ? (
        <WorkspaceBottomInset
          {...destinations}
          appearance={presentation.bottomNavigation}
          background={background}
          bar={bottom}
          rootBar={rootBottom}
        />
      ) : null}
    </View>
  );
}

/*** Keep routed page content bounded beside the permanent medium or expanded navigation. */
function WorkspaceBody({
  appearance,
  background,
  branding,
  compact,
  medium,
  navigation,
  onNavigate,
  showIcons,
  title,
}: {
  appearance: undefined | WorkspaceNavigationAppearance;
  background: WorkspaceNavigationAppearance['background'];
  branding: undefined | WorkspaceBranding;
  compact: boolean;
  medium: boolean;
  navigation: readonly ResolvedWorkspaceNavigationRoute[];
  showIcons: boolean;
  title: string;
  onNavigate: (route: ResolvedWorkspaceNavigationRoute) => void;
}) {
  return (
    <View style={[styles.body, tint(background ?? '#fff')]}>
      {!compact ? (
        <WorkspaceNavigationList
          appearance={appearance}
          branding={branding}
          navigation={navigation}
          showIcons={showIcons}
          title={title}
          width={medium ? 220 : NAVIGATION_GEOMETRY.sidebar.width}
          onNavigate={onNavigate}
        />
      ) : null}
      <View style={styles.content}>
        <Slot />
      </View>
    </View>
  );
}

/*** Overlay the same navigation list above routed content on compact viewports. */
function WorkspaceNavigationOverlay({
  appearance,
  branding,
  navigation,
  onClose,
  onNavigate,
  showIcons,
  title,
}: {
  appearance: undefined | WorkspaceNavigationAppearance;
  branding: undefined | WorkspaceBranding;
  navigation: readonly ResolvedWorkspaceNavigationRoute[];
  showIcons: boolean;
  title: string;
  onClose: () => void;
  onNavigate: (route: ResolvedWorkspaceNavigationRoute) => void;
}) {
  return (
    <View style={styles.overlay}>
      <Pressable
        accessibilityLabel="Close navigation"
        accessibilityRole="button"
        style={styles.scrim}
        onPress={onClose}
      />
      <WorkspaceNavigationList
        appearance={appearance}
        branding={branding}
        navigation={navigation}
        showIcons={showIcons}
        title={title}
        width={NAVIGATION_GEOMETRY.sidebar.width}
        onNavigate={onNavigate}
      />
    </View>
  );
}

/*** Present the same hierarchy in a permanent panel or compact overlay. */
function WorkspaceNavigationList({
  appearance,
  branding,
  navigation,
  onNavigate,
  showIcons,
  title,
  width,
}: {
  appearance: undefined | WorkspaceNavigationAppearance;
  branding: undefined | WorkspaceBranding;
  navigation: readonly ResolvedWorkspaceNavigationRoute[];
  showIcons: boolean;
  title: string;
  width: number;
  onNavigate: (route: ResolvedWorkspaceNavigationRoute) => void;
}) {
  return (
    <ScrollView
      accessibilityLabel={`${title} navigation`}
      contentContainerStyle={styles.navigationContent}
      style={[
        styles.navigation,
        { width },
        tint(appearance?.background),
        appearance?.divider === undefined
          ? null
          : {
              borderRightColor: appearance.divider,
              borderRightWidth: NAVIGATION_GEOMETRY.borderWidth,
            },
      ]}
    >
      <WorkspaceNavigationTitle appearance={appearance} branding={branding} title={title} />
      {navigation.map((route) => (
        <WorkspaceNavigationItem
          appearance={appearance}
          key={route.id}
          orientation="vertical"
          route={route}
          showIcon={showIcons}
          onNavigate={onNavigate}
        />
      ))}
    </ScrollView>
  );
}

/*** Head the navigation list with consumer branding, or the workspace title without it. */
function WorkspaceNavigationTitle({
  appearance,
  branding,
  title,
}: {
  appearance: undefined | WorkspaceNavigationAppearance;
  branding: undefined | WorkspaceBranding;
  title: string;
}) {
  if (branding) {
    return (
      <View style={styles.navigationBrand}>
        <WorkspaceBrand branding={branding} title={title} />
      </View>
    );
  }
  return (
    <Text
      style={[
        styles.navigationTitle,
        appearance?.mutedForeground === undefined ? null : { color: appearance.mutedForeground },
      ]}
    >
      {title}
    </Text>
  );
}

/*** Apply a consumer background only when one is supplied, preserving the default style. */
function tint(backgroundColor: WorkspaceNavigationAppearance['background']) {
  return backgroundColor === undefined ? null : { backgroundColor };
}

const styles = StyleSheet.create({
  frame: { flex: 1, minHeight: 0 },
  root: { backgroundColor: '#fff', flex: 1, minHeight: 0 },
  body: { flex: 1, flexDirection: 'row', minHeight: 0 },
  content: { flex: 1, minHeight: 0 },
  navigation: { backgroundColor: '#f9fafb', flexGrow: 0, flexShrink: 0 },
  navigationContent: { gap: 4, padding: 12 },
  navigationBrand: { padding: 8 },
  navigationTitle: { color: '#4b5563', fontSize: 12, fontWeight: '700', padding: 8 },
  overlay: {
    bottom: 0,
    flexDirection: 'row',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 2,
  },
  scrim: { backgroundColor: '#0008', bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 },
});

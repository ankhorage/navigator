import { type Href, usePathname } from 'expo-router';
import { TabList, Tabs, TabTrigger } from 'expo-router/ui';
import { type ComponentType, useCallback, useState } from 'react';
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { type EdgeInsets, useSafeAreaInsets } from 'react-native-safe-area-context';

import type {
  HeadlessTabsAppearance,
  NavigatorResponsiveSize,
  ResolvedTabsPresentation,
} from '@ankhorage/contracts/navigator';

import type {
  HeadlessTabsBrandingMediaResolver,
  HeadlessTabsPresentationOrientation,
  HeadlessTabsPresentationProps,
  HeadlessTabsResolvedAppearance,
  HeadlessTabsRoute,
  HeadlessTabsThemeRoleResolver,
} from '../../../../types/headlessTabs.js';
import { useHydrationSafeSize } from '../../../../utils/useHydrationSafeSize.js';
import { resolveHeadlessTabsPrimaryNavigation } from '../../domain/resolveHeadlessTabsPrimaryNavigation.js';

import { BuiltInTabsPresentation } from './BuiltInTabsPresentation.js';
import { HeadlessTabsBody } from './HeadlessTabsBody.js';
import { NavigatorTabTrigger } from './NavigatorTabTrigger.js';

/*** Render one stable headless Expo Router tab topology with Navigator-owned presentations. */
export function HeadlessTabsLayout({
  appearance: authoredAppearance,
  brandingMediaResolver,
  routes,
  presentations,
  customPresentation: CustomPresentation,
  customPresentationOrientation = 'horizontal',
  themeRoleResolver,
}: HeadlessTabsLayoutProps) {
  const size = useHydrationSafeSize();
  const presentation = selectPresentation(presentations, size);
  const sidebarCollapse = useSidebarCollapse(presentation);
  const insets = useSafeAreaInsets();
  const model = createHeadlessTabsLayoutModel({
    authoredAppearance,
    brandingMediaResolver,
    customPresentationOrientation,
    CustomPresentation,
    insets,
    presentation,
    routes,
    sidebarCollapse,
    size,
    themeRoleResolver,
  });
  return (
    <Tabs style={styles.root}>
      <HeadlessTabsBody
        appearance={model.appearance}
        bottomNavigationStyle={model.layout.bottomNavigationStyle}
        layoutStyle={model.layout.layoutStyle}
        navigation={model.navigation}
        navigationFirst={model.layout.navigationFirst}
        navigationInsets={model.layout.navigationInsets}
        navigationPanelStyle={model.layout.navigationPanelStyle}
        vertical={model.layout.vertical}
      />
      <TabList style={styles.hidden}>
        {routes.map((route) => (
          <TabTrigger href={route.href as Href} key={route.name} name={route.name} />
        ))}
      </TabList>
    </Tabs>
  );
}

/*** Keep sidebar collapse state and its layout request within Navigator's presentation owner. */
function useSidebarCollapse(
  presentation: ResolvedTabsPresentation,
): HeadlessTabsPresentationProps['sidebarCollapse'] {
  const [collapsed, setCollapsed] = useState(false);
  const requestToggle = useCallback(() => {
    setCollapsed((current) => !current);
  }, []);
  return presentation === 'sidebar' ? { collapsed, requestToggle } : undefined;
}

/*** Assemble the current presentation model while retaining layout ownership in Navigator. */
function createHeadlessTabsLayoutModel({
  authoredAppearance,
  brandingMediaResolver,
  customPresentationOrientation,
  CustomPresentation,
  insets,
  presentation,
  routes,
  sidebarCollapse,
  size,
  themeRoleResolver,
}: HeadlessTabsLayoutModelInput) {
  const orientation = resolveHeadlessTabsPresentationOrientation(
    presentation,
    customPresentationOrientation,
  );
  const appearance = resolveHeadlessTabsAppearance(
    authoredAppearance,
    brandingMediaResolver,
    themeRoleResolver,
  );
  const layout = resolveHeadlessTabsLayout(
    presentation,
    orientation,
    insets,
    sidebarCollapse?.collapsed ?? false,
  );
  return {
    appearance,
    layout,
    navigation: (
      <TabsNavigation
        appearance={appearance}
        CustomPresentation={CustomPresentation}
        orientation={orientation}
        presentation={presentation}
        routes={routes}
        sidebarCollapse={sidebarCollapse}
        size={size}
      />
    ),
  };
}

interface HeadlessTabsLayoutModelInput {
  authoredAppearance: HeadlessTabsAppearance | undefined;
  brandingMediaResolver: HeadlessTabsBrandingMediaResolver | undefined;
  CustomPresentation: ComponentType<HeadlessTabsPresentationProps> | undefined;
  customPresentationOrientation: HeadlessTabsPresentationOrientation;
  insets: EdgeInsets;
  presentation: ResolvedTabsPresentation;
  routes: readonly HeadlessTabsRoute[];
  sidebarCollapse: HeadlessTabsPresentationProps['sidebarCollapse'];
  size: NavigatorResponsiveSize;
  themeRoleResolver: HeadlessTabsThemeRoleResolver | undefined;
}

/**
 * Runtime inputs for the cross-platform headless-tabs adapter. Routes remain mounted in one headless Router
 * topology while Navigator selects bottom, top, rail, sidebar, or registered custom chrome.
 */
interface HeadlessTabsLayoutProps {
  presentations: Readonly<Record<NavigatorResponsiveSize, ResolvedTabsPresentation>>;
  routes: readonly HeadlessTabsRoute[];
  appearance?: HeadlessTabsAppearance;
  brandingMediaResolver?: HeadlessTabsBrandingMediaResolver;
  customPresentation?: ComponentType<HeadlessTabsPresentationProps>;
  customPresentationOrientation?: HeadlessTabsPresentationOrientation;
  initialRouteName?: string;
  themeRoleResolver?: HeadlessTabsThemeRoleResolver;
}

/** Resolve serializable appearance references at the application boundary before rendering. */
function resolveHeadlessTabsAppearance(
  appearance: HeadlessTabsAppearance | undefined,
  brandingMediaResolver: HeadlessTabsBrandingMediaResolver | undefined,
  themeRoleResolver: HeadlessTabsThemeRoleResolver | undefined,
): HeadlessTabsResolvedAppearance | undefined {
  if (appearance === undefined || themeRoleResolver === undefined) return undefined;
  return {
    background: themeRoleResolver(appearance.background),
    foreground: themeRoleResolver(appearance.foreground),
    divider: themeRoleResolver(appearance.divider),
    interaction: {
      disabled: themeRoleResolver(appearance.interaction.disabled),
      focus: themeRoleResolver(appearance.interaction.focus),
      hover: themeRoleResolver(appearance.interaction.hover),
      pressed: themeRoleResolver(appearance.interaction.pressed),
      selected: themeRoleResolver(appearance.interaction.selected),
    },
    ...(appearance.branding === undefined || brandingMediaResolver === undefined
      ? {}
      : {
          branding: {
            ...(appearance.branding.label === undefined
              ? {}
              : { label: appearance.branding.label }),
            source: brandingMediaResolver(appearance.branding.logo),
          },
        }),
  };
}

/*** Resolve shell geometry and safe areas for the current built-in presentation. */
function resolveHeadlessTabsLayout(
  presentation: ResolvedTabsPresentation,
  orientation: HeadlessTabsPresentationOrientation,
  insets: EdgeInsets,
  sidebarCollapsed: boolean,
): ResolvedHeadlessTabsLayout {
  const vertical =
    presentation === 'rail' ||
    presentation === 'sidebar' ||
    (presentation === 'custom' && orientation === 'vertical');
  const navigationInsets =
    presentation === 'top'
      ? { paddingTop: insets.top }
      : vertical
        ? {
            paddingBottom: insets.bottom,
            paddingLeft: insets.left,
            paddingTop: insets.top,
          }
        : undefined;
  const navigationPanelStyle =
    presentation === 'rail'
      ? styles.railPanel
      : presentation === 'sidebar'
        ? sidebarCollapsed
          ? styles.railPanel
          : styles.sidebarPanel
        : undefined;
  return {
    bottomNavigationStyle: StyleSheet.compose(styles.bottomNavigation, {
      paddingBottom: insets.bottom,
    }),
    layoutStyle: vertical ? styles.row : styles.column,
    navigationFirst: vertical || presentation === 'top' || presentation === 'custom',
    navigationInsets,
    navigationPanelStyle,
    vertical,
  };
}

/*** Resolve the actual selected presentation direction without changing Navigator-owned geometry. */
function resolveHeadlessTabsPresentationOrientation(
  presentation: ResolvedTabsPresentation,
  customPresentationOrientation: HeadlessTabsPresentationOrientation,
): HeadlessTabsPresentationOrientation {
  if (presentation === 'rail' || presentation === 'sidebar') return 'vertical';
  if (presentation === 'custom') return customPresentationOrientation;
  return 'horizontal';
}

interface ResolvedHeadlessTabsLayout {
  bottomNavigationStyle: StyleProp<ViewStyle>;
  layoutStyle: StyleProp<ViewStyle>;
  navigationFirst: boolean;
  navigationInsets: undefined | ViewStyle;
  navigationPanelStyle: StyleProp<ViewStyle>;
  vertical: boolean;
}

/*** Select one fixed presentation without altering the Router-owned topology. */
function selectPresentation(
  presentations: HeadlessTabsLayoutProps['presentations'],
  size: NavigatorResponsiveSize,
): ResolvedTabsPresentation {
  switch (size) {
    case 'compact':
      return presentations.compact;
    case 'medium':
      return presentations.medium;
    case 'expanded':
      return presentations.expanded;
  }
}

/*** Select built-in or registered custom chrome for the currently visible routes. */
function TabsNavigation({
  appearance,
  CustomPresentation,
  orientation,
  presentation,
  routes,
  sidebarCollapse,
  size,
}: TabsNavigationProps) {
  const pathname = usePathname();
  const { selectedRouteName, visibleRoutes } = resolveHeadlessTabsPrimaryNavigation(
    routes,
    pathname,
    size,
  );
  /*** Bind a custom renderer to the active Expo Router tab context for one visible route. */
  const renderItem: HeadlessTabsPresentationProps['renderItem'] = (route, render) => (
    <NavigatorTabTrigger
      key={route.name}
      render={render}
      route={route}
      selected={selectedRouteName === undefined ? undefined : selectedRouteName === route.name}
    />
  );
  if (CustomPresentation !== undefined) {
    return (
      <CustomPresentation
        orientation={orientation}
        presentation={presentation}
        renderItem={renderItem}
        routes={visibleRoutes}
        sidebarCollapse={sidebarCollapse}
      />
    );
  }
  if (presentation === 'custom') return null;
  return (
    <BuiltInTabsPresentation
      appearance={appearance}
      presentation={presentation}
      routes={visibleRoutes}
    />
  );
}

interface TabsNavigationProps {
  appearance: HeadlessTabsResolvedAppearance | undefined;
  CustomPresentation: ComponentType<HeadlessTabsPresentationProps> | undefined;
  orientation: HeadlessTabsPresentationOrientation;
  presentation: ResolvedTabsPresentation;
  routes: readonly HeadlessTabsRoute[];
  sidebarCollapse: HeadlessTabsPresentationProps['sidebarCollapse'];
  size: NavigatorResponsiveSize;
}

const styles = StyleSheet.create({
  bottomNavigation: {},
  column: { flex: 1, flexDirection: 'column' },
  hidden: { display: 'none' },
  railPanel: { flexShrink: 0, minHeight: 0, width: 88 },
  root: { flex: 1 },
  row: { flex: 1, flexDirection: 'row' },
  sidebarPanel: { flexShrink: 0, minHeight: 0, width: 280 },
});

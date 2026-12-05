import type {
  HeadlessTabsAppearance,
  NavigatorResponsiveSize,
  ResolvedTabsPresentation,
} from '@ankhorage/contracts/navigator';
import type { Href } from 'expo-router';
import { TabList, Tabs, TabTrigger } from 'expo-router/ui';
import { type ComponentType, type ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { type EdgeInsets, useSafeAreaInsets } from 'react-native-safe-area-context';

import type {
  HeadlessTabsBrandingMediaResolver,
  HeadlessTabsPresentationOrientation,
  HeadlessTabsPresentationProps,
  HeadlessTabsResolvedAppearance,
  HeadlessTabsRoute,
  HeadlessTabsThemeRoleResolver,
} from '../../../../types/headlessTabs.js';
import { useHydrationSafeSize } from '../../../../utils/useHydrationSafeSize.js';
import { BuiltInTabsPresentation } from './BuiltInTabsPresentation.js';
import { HeadlessTabsViewport } from './HeadlessTabsViewport.js';
import { NavigatorTabTrigger } from './NavigatorTabTrigger.js';

/*** Render one stable headless Expo Router tab topology with Navigator-owned presentations. */
export function HeadlessTabsLayout({
  appearance: authoredAppearance,
  brandingMediaResolver,
  routes,
  presentations,
  initialRouteName,
  customPresentation: CustomPresentation,
  customPresentationOrientation = 'horizontal',
  themeRoleResolver,
}: HeadlessTabsLayoutProps) {
  const size = useHydrationSafeSize();
  const presentation = selectPresentation(presentations, size);
  const insets = useSafeAreaInsets();
  const orientation = resolveHeadlessTabsPresentationOrientation(
    presentation,
    customPresentationOrientation,
  );
  const layout = resolveHeadlessTabsLayout(presentation, orientation, insets);
  const appearance = resolveHeadlessTabsAppearance(
    authoredAppearance,
    brandingMediaResolver,
    themeRoleResolver,
  );
  const navigation = createTabsNavigation({
    appearance,
    CustomPresentation,
    orientation,
    presentation,
    routes,
  });
  return (
    <Tabs options={{ initialRouteName }} style={styles.root}>
      <HeadlessTabsBody
        bottomNavigationStyle={layout.bottomNavigationStyle}
        appearance={appearance}
        layoutStyle={layout.layoutStyle}
        navigation={navigation}
        navigationFirst={layout.navigationFirst}
        navigationInsets={layout.navigationInsets}
        navigationPanelStyle={layout.navigationPanelStyle}
        vertical={layout.vertical}
      />
      <TabList style={styles.hidden}>
        {routes.map((route) => (
          <TabTrigger href={route.href as Href} key={route.name} name={route.name} />
        ))}
      </TabList>
    </Tabs>
  );
}

/*** Construct the current Navigator presentation without changing the headless Expo Router topology. */
function createTabsNavigation(props: Parameters<typeof TabsNavigation>[0]) {
  return <TabsNavigation {...props} />;
}

/*** Place Navigator-owned navigation chrome around the bounded tab content slot. */
function HeadlessTabsBody({
  appearance,
  bottomNavigationStyle,
  layoutStyle,
  navigation,
  navigationFirst,
  navigationInsets,
  navigationPanelStyle,
  vertical,
}: {
  appearance: HeadlessTabsResolvedAppearance | undefined;
  bottomNavigationStyle: StyleProp<ViewStyle>;
  layoutStyle: StyleProp<ViewStyle>;
  navigation: ReactNode;
  navigationFirst: boolean;
  navigationInsets: ViewStyle | undefined;
  navigationPanelStyle: StyleProp<ViewStyle>;
  vertical: boolean;
}) {
  return (
    <View
      style={[
        layoutStyle,
        appearance === undefined ? undefined : { backgroundColor: appearance.background },
      ]}
    >
      {navigationFirst ? (
        <View
          style={[
            navigationPanelStyle,
            navigationInsets,
            appearance === undefined ? undefined : { backgroundColor: appearance.background },
          ]}
        >
          {navigation}
        </View>
      ) : null}
      {vertical ? (
        <View
          style={[
            styles.divider,
            appearance === undefined ? undefined : { backgroundColor: appearance.divider },
          ]}
        />
      ) : null}
      <HeadlessTabsViewport />
      {!navigationFirst ? (
        <View
          style={[
            bottomNavigationStyle,
            appearance === undefined ? undefined : { backgroundColor: appearance.background },
          ]}
        >
          {navigation}
        </View>
      ) : null}
    </View>
  );
}

/**
 * Runtime inputs for the cross-platform headless-tabs adapter. Routes remain mounted in one headless Router
 * topology while Navigator selects bottom, top, rail, sidebar, or registered custom chrome.
 */
interface HeadlessTabsLayoutProps {
  appearance?: HeadlessTabsAppearance;
  brandingMediaResolver?: HeadlessTabsBrandingMediaResolver;
  routes: readonly HeadlessTabsRoute[];
  presentations: Readonly<Record<NavigatorResponsiveSize, ResolvedTabsPresentation>>;
  initialRouteName?: string;
  customPresentation?: ComponentType<HeadlessTabsPresentationProps>;
  customPresentationOrientation?: HeadlessTabsPresentationOrientation;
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
        ? styles.sidebarPanel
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
  navigationInsets: ViewStyle | undefined;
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
}: {
  appearance: HeadlessTabsResolvedAppearance | undefined;
  CustomPresentation: ComponentType<HeadlessTabsPresentationProps> | undefined;
  orientation: HeadlessTabsPresentationOrientation;
  presentation: ResolvedTabsPresentation;
  routes: readonly HeadlessTabsRoute[];
}) {
  const visibleRoutes = routes.filter((route) => route.visible);
  /*** Bind a custom renderer to the active Expo Router tab context for one visible route. */
  const renderItem: HeadlessTabsPresentationProps['renderItem'] = (route, render) => (
    <NavigatorTabTrigger key={route.name} render={render} route={route} />
  );
  if (CustomPresentation !== undefined) {
    return (
      <CustomPresentation
        orientation={orientation}
        presentation={presentation}
        renderItem={renderItem}
        routes={visibleRoutes}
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

const styles = StyleSheet.create({
  bottomNavigation: {},
  column: { flex: 1, flexDirection: 'column' },
  divider: { alignSelf: 'stretch', width: StyleSheet.hairlineWidth },
  hidden: { display: 'none' },
  railPanel: { flexShrink: 0, minHeight: 0, width: 88 },
  root: { flex: 1 },
  row: { flex: 1, flexDirection: 'row' },
  sidebarPanel: { flexShrink: 0, minHeight: 0, width: 280 },
});

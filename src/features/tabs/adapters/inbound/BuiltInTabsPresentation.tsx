import { Fragment, type ReactNode } from 'react';
import { Image, ImageBackground, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { ResolvedTabsPresentation } from '@ankhorage/contracts/navigator';

import type {
  HeadlessTabsItem,
  HeadlessTabsResolvedAppearance,
  HeadlessTabsRoute,
} from '../../../../types/headlessTabs.js';

import { NavigatorTabItem } from './NavigatorTabItem.js';
import { NavigatorTabTrigger } from './NavigatorTabTrigger.js';

/*** Render the accessible unthemed fallback for a built-in Navigator tab topology. */
export function BuiltInTabsPresentation({
  appearance,
  presentation,
  renderItem,
  routes,
}: BuiltInTabsPresentationProps) {
  const horizontal = presentation === 'bottom' || presentation === 'top';
  if (!horizontal) {
    return (
      <BuiltInTabsVerticalNavigation
        appearance={appearance}
        presentation={presentation === 'rail' ? 'rail' : 'sidebar'}
        renderItem={renderItem}
        routes={routes}
      />
    );
  }
  return (
    <View
      accessibilityRole="tablist"
      style={styles.horizontalNavigation}
      testID={`navigator-tabs-${presentation}`}
    >
      {routes.map((route) => (
        <Fragment key={route.name}>
          {renderTabItem(route, appearance, 'horizontal', renderItem)}
        </Fragment>
      ))}
    </View>
  );
}

/*** Render the scrollable Navigator rail or sidebar, including sidebar-only branding. */
function BuiltInTabsVerticalNavigation({
  appearance,
  presentation,
  renderItem,
  routes,
}: BuiltInTabsVerticalNavigationProps) {
  const items = (
    <View style={presentation === 'rail' ? styles.railItems : styles.sidebarItems}>
      <BuiltInTabsBranding appearance={appearance} presentation={presentation} />
      {routes.map((route) => (
        <Fragment key={route.name}>
          {renderTabItem(route, appearance, presentation, renderItem)}
        </Fragment>
      ))}
    </View>
  );
  const navigation = (
    <ScrollView
      accessibilityRole="tablist"
      showsVerticalScrollIndicator={false}
      style={styles.verticalNavigation}
      testID={`navigator-tabs-${presentation}`}
    >
      {items}
    </ScrollView>
  );
  if (presentation !== 'sidebar' || appearance?.sidebarBackground === undefined) return navigation;
  return (
    <ImageBackground source={appearance.sidebarBackground} style={styles.sidebarBackground}>
      {navigation}
    </ImageBackground>
  );
}

interface BuiltInTabsVerticalNavigationProps {
  appearance: HeadlessTabsResolvedAppearance | undefined;
  presentation: 'rail' | 'sidebar';
  renderItem: BuiltInTabsPresentationProps['renderItem'];
  routes: readonly HeadlessTabsRoute[];
}

/** Use a host navigation item binding when supplied, otherwise bind Expo Router's active tab. */
function renderTabItem(
  route: HeadlessTabsRoute,
  appearance: HeadlessTabsResolvedAppearance | undefined,
  orientation: 'horizontal' | 'rail' | 'sidebar',
  renderItem: BuiltInTabsPresentationProps['renderItem'],
) {
  if (renderItem !== undefined) return renderItem(route, orientation);
  return (
    <NavigatorTabTrigger
      key={route.name}
      render={createItemRenderer(appearance, orientation)}
      route={route}
    />
  );
}

/*** Render branding only in the Sidebar presentation when the authored appearance supplies it. */
function BuiltInTabsBranding({
  appearance,
  presentation,
}: Pick<BuiltInTabsPresentationProps, 'appearance' | 'presentation'>) {
  if (presentation !== 'sidebar' || appearance?.branding === undefined) return null;
  return (
    <View
      style={appearance.branding.inline ? styles.brandingInline : styles.branding}
      testID="navigator-tabs-branding"
    >
      <Image resizeMode="contain" source={appearance.branding.source} style={styles.brandingLogo} />
      {appearance.branding.label === undefined ? null : (
        <Text numberOfLines={1} style={{ color: appearance.foreground }}>
          {appearance.branding.label}
        </Text>
      )}
    </View>
  );
}

/*** Adapt the shared item binding to Navigator's minimal standalone item chrome. */
function createItemRenderer(
  appearance: HeadlessTabsResolvedAppearance | undefined,
  orientation: 'horizontal' | 'rail' | 'sidebar',
): (item: HeadlessTabsItem) => ReactNode {
  return (item) => (
    <NavigatorTabItem appearance={appearance} item={item} orientation={orientation} />
  );
}

interface BuiltInTabsPresentationProps {
  appearance: HeadlessTabsResolvedAppearance | undefined;
  presentation: Exclude<ResolvedTabsPresentation, 'custom'>;
  routes: readonly HeadlessTabsRoute[];
  renderItem?: (
    route: HeadlessTabsRoute,
    orientation: 'horizontal' | 'rail' | 'sidebar',
  ) => ReactNode;
}

const styles = StyleSheet.create({
  branding: { alignItems: 'center', gap: 8, paddingBottom: 8 },
  brandingInline: { alignItems: 'center', flexDirection: 'row', gap: 8, paddingBottom: 8 },
  brandingLogo: { height: 32, width: 80 },
  horizontalNavigation: { flexDirection: 'row' },
  railItems: { gap: 8, paddingHorizontal: 4, paddingVertical: 8, width: '100%' },
  sidebarItems: { gap: 8, padding: 16, width: '100%' },
  sidebarBackground: { flex: 1, minHeight: 0, width: '100%' },
  verticalNavigation: { flex: 1, minHeight: 0, width: '100%' },
});

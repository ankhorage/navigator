import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NAVIGATION_GEOMETRY } from '../../../../constants/navigationGeometry.js';
import type { ResolvedWorkspaceNavigationRoute } from '../../../../types/workspaceNavigation.js';
import type { WorkspaceNavigationAppearance } from '../../../../types/workspacePresentation.js';

import { WorkspaceNavigationItem } from './WorkspaceNavigationItem.js';

/***
 * Own the bottom safe area for the existing scrollable bar and the fixed root bar.
 */
export function WorkspaceBottomInset({
  appearance,
  background,
  bar,
  rootBar,
  navigation,
  onNavigate,
  title,
}: {
  appearance: undefined | WorkspaceNavigationAppearance;
  background: WorkspaceNavigationAppearance['background'];
  bar: boolean;
  navigation: readonly ResolvedWorkspaceNavigationRoute[];
  rootBar: boolean;
  title: string;
  onNavigate: (route: ResolvedWorkspaceNavigationRoute) => void;
}) {
  const barBackground = appearance?.background ?? '#f9fafb';
  const items = renderWorkspaceBarItems(navigation, rootBar, appearance, onNavigate);

  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      style={{ backgroundColor: bar || rootBar ? barBackground : (background ?? '#fff') }}
    >
      {bar || rootBar ? (
        <View
          style={[
            styles.bar,
            appearance?.divider === undefined ? null : { borderTopColor: appearance.divider },
          ]}
        >
          {rootBar ? (
            <View accessibilityLabel={`${title} navigation`} style={styles.rootContent}>
              {items}
            </View>
          ) : (
            <ScrollView
              horizontal
              accessibilityLabel={`${title} navigation`}
              contentContainerStyle={styles.content}
              showsHorizontalScrollIndicator={false}
            >
              {items}
            </ScrollView>
          )}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

/*** Render stable workspace destinations for the selected compact bar. */
function renderWorkspaceBarItems(
  navigation: readonly ResolvedWorkspaceNavigationRoute[],
  rootBar: boolean,
  appearance: undefined | WorkspaceNavigationAppearance,
  onNavigate: (route: ResolvedWorkspaceNavigationRoute) => void,
) {
  return (rootBar ? navigation.filter((route) => route.parentId === undefined) : navigation).map(
    (route) => (
      <WorkspaceNavigationItem
        showIcon
        appearance={appearance}
        key={route.id}
        orientation="horizontal"
        route={route}
        onNavigate={onNavigate}
      />
    ),
  );
}

const styles = StyleSheet.create({
  bar: { borderTopColor: '#d1d5db', borderTopWidth: NAVIGATION_GEOMETRY.borderWidth },
  content: { flexGrow: 1, gap: 4, paddingHorizontal: 4 },
  rootContent: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, paddingHorizontal: 4 },
});

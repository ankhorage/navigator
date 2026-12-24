import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ResolvedWorkspaceNavigationRoute } from '../../../../types/workspaceNavigation.js';
import type { WorkspaceNavigationAppearance } from '../../../../types/workspacePresentation.js';

import { WorkspaceNavigationItem } from './WorkspaceNavigationItem.js';

/***
 * Own the bottom safe area and, when requested, keep every visible workspace destination reachable
 * in one scrollable compact bar.
 */
export function WorkspaceBottomInset({
  appearance,
  background,
  bar,
  navigation,
  onNavigate,
  title,
}: {
  appearance: undefined | WorkspaceNavigationAppearance;
  background: WorkspaceNavigationAppearance['background'];
  bar: boolean;
  navigation: readonly ResolvedWorkspaceNavigationRoute[];
  title: string;
  onNavigate: (route: ResolvedWorkspaceNavigationRoute) => void;
}) {
  const barBackground = appearance?.background ?? '#f9fafb';

  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      style={{ backgroundColor: bar ? barBackground : (background ?? '#fff') }}
    >
      {bar ? (
        <View
          style={[
            styles.bar,
            appearance?.divider === undefined ? null : { borderTopColor: appearance.divider },
          ]}
        >
          <ScrollView
            horizontal
            accessibilityLabel={`${title} navigation`}
            contentContainerStyle={styles.content}
            showsHorizontalScrollIndicator={false}
          >
            {navigation.map((route) => (
              <WorkspaceNavigationItem
                showIcon
                appearance={appearance}
                key={route.id}
                orientation="horizontal"
                route={route}
                onNavigate={onNavigate}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: { borderTopColor: '#d1d5db', borderTopWidth: StyleSheet.hairlineWidth },
  content: { flexGrow: 1, gap: 4, padding: 4 },
});

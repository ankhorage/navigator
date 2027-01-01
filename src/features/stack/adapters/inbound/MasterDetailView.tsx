import { Navigator } from 'expo-router';
import { useTheme } from 'expo-router/react-navigation';
import { StyleSheet, View } from 'react-native';

import type { ResponsiveMasterDetailPresentation } from '@ankhorage/contracts/navigator';

import { useHydrationSafeSize } from '../../../../utils/useHydrationSafeSize.js';
import { resolveMasterDetailLayers } from '../../domain/resolveMasterDetailLayers.js';
import { resolveStackBackTarget } from '../../domain/resolveStackBackTarget.js';

import { MasterDetailPane } from './MasterDetailPane.js';

/***
 * Render every active route as its own bounded layer. Covered layers stay mounted, so list position,
 * query and filters survive detail, back and resize; screens keep owning their scrolling.
 */
export function MasterDetailView({
  master,
  detail,
  presentation,
}: {
  readonly detail: string;
  readonly master: string;
  readonly presentation: ResponsiveMasterDetailPresentation;
}) {
  const { NavigationContent, ...context } = Navigator.useContext();

  return (
    <NavigationContent>
      <MasterDetailLayers
        {...context}
        detail={detail}
        master={master}
        presentation={presentation}
      />
    </NavigationContent>
  );
}

/*** Update responsive layers beneath the navigator content's render-phase boundary. */
function MasterDetailLayers({
  state,
  descriptors,
  navigation,
  master,
  detail,
  presentation,
}: Omit<ReturnType<typeof Navigator.useContext>, 'NavigationContent'> & {
  readonly detail: string;
  readonly master: string;
  readonly presentation: ResponsiveMasterDetailPresentation;
}) {
  const { colors } = useTheme();
  const size = useHydrationSafeSize();
  const routes = state.routes.slice(0, state.index + 1);
  const layers = resolveMasterDetailLayers({
    routeNames: routes.map((route) => route.name),
    split: Reflect.get(presentation, size) === 'split',
    master,
    detail,
  });

  const descriptorByKey = new Map(Object.entries(descriptors));

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {routes.map((route, index) => {
        const layer = layers.at(index);
        const descriptor = descriptorByKey.get(route.key);
        if (layer === undefined || descriptor === undefined) return null;
        const target = resolveStackBackTarget<typeof navigation>(
          layer.ownHistory ? navigation : navigation.getParent(),
        );
        return (
          <MasterDetailPane
            back={{ canGoBack: target !== undefined, back: () => target?.goBack() }}
            key={route.key}
            masterWidth={size === 'expanded' ? 360 : 320}
            options={descriptor.options}
            pane={layer.pane}
            title={route.name}
            visible={layer.visible}
          >
            {descriptor.render()}
          </MasterDetailPane>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, minHeight: 0, overflow: 'hidden' },
});

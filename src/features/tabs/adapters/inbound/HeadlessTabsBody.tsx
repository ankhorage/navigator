import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { NAVIGATION_GEOMETRY } from '../../../../constants/navigationGeometry.js';
import type { HeadlessTabsResolvedAppearance } from '../../../../types/headlessTabs.js';

import { HeadlessTabsViewport } from './HeadlessTabsViewport.js';

/*** Render Navigator-owned navigation chrome around the stable headless tab viewport. */
export function HeadlessTabsBody({
  appearance,
  bottomNavigationStyle,
  layoutStyle,
  navigation,
  navigationFirst,
  navigationPanelStyle,
  vertical,
}: HeadlessTabsBodyProps) {
  const backgroundStyle =
    appearance === undefined ? undefined : { backgroundColor: appearance.background };
  return (
    <View style={[layoutStyle, backgroundStyle]}>
      {navigationFirst ? (
        <View style={[navigationPanelStyle, backgroundStyle]}>{navigation}</View>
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
        <View style={[bottomNavigationStyle, backgroundStyle]}>{navigation}</View>
      ) : null}
    </View>
  );
}

interface HeadlessTabsBodyProps {
  appearance: HeadlessTabsResolvedAppearance | undefined;
  bottomNavigationStyle: StyleProp<ViewStyle>;
  layoutStyle: StyleProp<ViewStyle>;
  navigation: ReactNode;
  navigationFirst: boolean;
  navigationPanelStyle: StyleProp<ViewStyle>;
  vertical: boolean;
}

const styles = StyleSheet.create({
  divider: { alignSelf: 'stretch', width: NAVIGATION_GEOMETRY.borderWidth },
});

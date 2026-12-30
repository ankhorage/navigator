import { Header, HeaderBackButton, useTheme } from 'expo-router/react-navigation';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import type { NavigatorBack } from '../../../../types/masterDetail.js';

import { MasterDetailBackContext } from './MasterDetailBackContext.js';

/*** Present one mounted Stack route as a full, master or detail layer with its own Stack header. */
export function MasterDetailPane({
  back,
  children,
  masterWidth,
  options,
  pane,
  title,
  visible,
}: {
  readonly back: NavigatorBack;
  readonly children: ReactNode;
  readonly masterWidth: number;
  readonly options: object;
  readonly pane: 'detail' | 'full' | 'master';
  readonly title: string;
  readonly visible: boolean;
}) {
  const { colors } = useTheme();
  const header = options as { readonly headerShown?: boolean; readonly title?: string };
  return (
    <View
      accessibilityElementsHidden={!visible}
      aria-hidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
      style={[
        styles.layer,
        visible ? styles.front : styles.back,
        { backgroundColor: colors.background },
        pane === 'master' && { right: undefined, width: masterWidth },
        pane === 'detail' && { left: masterWidth },
        !visible && Platform.OS === 'web' && WEB_HIDDEN,
      ]}
    >
      <MasterDetailBackContext.Provider value={back}>
        {header.headerShown === false ? null : (
          <Header
            headerLeft={
              back.canGoBack
                ? (props) => <HeaderBackButton {...props} onPress={back.back} />
                : undefined
            }
            title={header.title ?? title}
          />
        )}
        <View style={styles.screen}>{children}</View>
      </MasterDetailBackContext.Provider>
    </View>
  );
}

// Removes covered web content from the focus order while keeping its scroll position.
const WEB_HIDDEN = { overflow: 'hidden' as const, visibility: 'hidden' };

const styles = StyleSheet.create({
  layer: { bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 },
  front: { zIndex: 1 },
  back: { zIndex: 0 },
  screen: { flex: 1, minHeight: 0 },
});

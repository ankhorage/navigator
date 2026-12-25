import { StyleSheet, View } from 'react-native';

import type { WorkspaceBranding } from '../../../../types/workspacePresentation.js';

/*** Arrange the consumer's logo and wordmark as one image named after the workspace. */
export function WorkspaceBrand({
  branding,
  title,
}: {
  branding: WorkspaceBranding;
  title: string;
}) {
  return (
    <View accessible accessibilityLabel={title} accessibilityRole="image" style={styles.brand}>
      {branding.logo}
      {branding.wordmark}
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', flexDirection: 'row', gap: 8 },
});

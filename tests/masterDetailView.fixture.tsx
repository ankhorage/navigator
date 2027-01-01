import { expect, mock, test } from 'bun:test';
import { StackRouter } from 'expo-router/build/react-navigation/routers/StackRouter.js';
import { isValidElement, type ReactElement, type ReactNode } from 'react';

import type { ResponsiveMasterDetailPresentation } from '@ankhorage/contracts/navigator';

const routes = [{ key: 'master', name: 'companies' }];
const descriptors = { master: { options: {}, render: () => 'list' } };
const navigation = { canGoBack: () => false, getParent: () => undefined };
let size: 'compact' | 'expanded' = 'expanded';
let rendererReady = false;

mock.module('expo-router', () => ({
  Navigator: {
    useContext: () => {
      rendererReady = true;
      return {
        state: { routes, index: 0 },
        descriptors,
        navigation,
        NavigationContent: ({ children }: { children: ReactNode }) => {
          if (!rendererReady) throw new Error('Renderer used after its render phase');
          return children;
        },
      };
    },
  },
}));
mock.module('expo-router/react-navigation', () => ({
  StackRouter,
  useTheme: () => ({ colors: { background: 'surface' } }),
}));
mock.module('react-native', () => ({
  Platform: { OS: 'web' },
  StyleSheet: { create: (styles: unknown) => styles },
  View: () => null,
}));
mock.module('../src/utils/useHydrationSafeSize', () => ({
  useHydrationSafeSize: () => {
    rendererReady = false;
    return size;
  },
}));
mock.module('../src/features/stack/adapters/inbound/MasterDetailPane', () => ({
  MasterDetailPane: () => null,
}));

const { MasterDetailView } =
  await import('../src/features/stack/adapters/inbound/MasterDetailView');
const presentation: ResponsiveMasterDetailPresentation = {
  compact: 'stack',
  medium: 'split',
  expanded: 'split',
};

test('keeps the hook renderer ahead of resize updates and paints the empty detail surface', () => {
  for (const nextSize of ['expanded', 'compact', 'expanded'] as const) {
    size = nextSize;
    const content = MasterDetailView({ master: 'companies', detail: '[uid]', presentation });
    expect(isValidElement(content)).toBe(true);
    const rendered = (content.type as (props: typeof content.props) => ReactElement)(content.props);
    const child = rendered as ReactElement;
    const container = (
      child.type as (props: typeof child.props) => ReactElement<{
        children: ReactElement<{ children: string; pane: string }>[];
        style: unknown[];
      }>
    )(child.props);
    expect(container.props.style).toContainEqual({ backgroundColor: 'surface' });
    const pane = container.props.children[0];
    if (pane === undefined) throw new Error('Missing master pane');
    expect(pane.props.pane).toBe(nextSize === 'expanded' ? 'master' : 'full');
    expect(pane.props.children).toBe('list');
  }
});

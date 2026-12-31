import { expect, test } from 'bun:test';

import { NAVIGATION_GEOMETRY } from '../src/constants/navigationGeometry';
import { resolveNavigationPanelStyle } from '../src/features/tabs/domain/resolveNavigationPanelStyle';
import { resolveResponsiveSize } from '../src/utils/resolveResponsiveSize';

const insets = { bottom: 34, left: 20, right: 10, top: 47 };

test('publishes the approved navigation geometry', () => {
  expect(NAVIGATION_GEOMETRY).toMatchObject({
    appBar: { minHeight: 56, iconSize: 20, iconLabelGap: 8 },
    bottomBar: { minHeight: 56, iconSize: 24, iconLabelGap: 4 },
    topTabs: { minHeight: 48 },
    rail: { width: 88, iconSize: 24, iconLabelGap: 4 },
    sidebar: { width: 280, itemMinHeight: 48, iconSize: 20, iconLabelGap: 8 },
    minTargetSize: 48,
  });
});

test.each([
  [479, 'compact'],
  [767, 'compact'],
  [768, 'medium'],
  [1023, 'medium'],
  [1024, 'expanded'],
] as const)('classifies an available width of %d as %s', (width, size) => {
  expect(resolveResponsiveSize(width)).toBe(size);
});

test('adds safe areas to side panels without shrinking their visual width', () => {
  expect(resolveNavigationPanelStyle({ presentation: 'rail', insets })).toMatchObject({
    paddingBottom: 34,
    paddingLeft: 20,
    paddingTop: 47,
    width: 108,
  });
  expect(resolveNavigationPanelStyle({ presentation: 'sidebar', insets }).width).toBe(300);
  expect(
    resolveNavigationPanelStyle({ presentation: 'sidebar', insets, collapsed: true }).width,
  ).toBe(108);
});

test('consumes only the edges each horizontal bar touches', () => {
  expect(resolveNavigationPanelStyle({ presentation: 'bottom', insets })).toEqual({
    paddingBottom: 34,
    paddingLeft: 20,
    paddingRight: 10,
  });
  expect(resolveNavigationPanelStyle({ presentation: 'top', insets })).toEqual({
    paddingLeft: 20,
    paddingRight: 10,
    paddingTop: 47,
  });
});

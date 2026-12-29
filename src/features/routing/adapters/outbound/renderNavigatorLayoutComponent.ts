/***
 * Render the layout component around one navigator element. Guards of a wrapped root layout live in
 * their own component below the wrapper, so a wrapper that remounts its children on a session change
 * reads every guard again; guards read in the layout itself would stay stale.
 */
export function renderNavigatorLayoutComponent(
  navigator: string,
  hasRootLayoutWrapper: boolean,
  hasGuards: boolean,
): string {
  if (!hasRootLayoutWrapper)
    return renderComponent('export default ', 'NavigatorLayout', navigator);
  if (!hasGuards) {
    return renderComponent('export default ', 'NavigatorLayout', wrapRootLayout(navigator));
  }
  const guarded = renderComponent('', 'GuardedNavigator', navigator);
  const root = renderComponent(
    'export default ',
    'NavigatorLayout',
    wrapRootLayout('<GuardedNavigator />'),
  );
  return `${guarded}\n${root}`;
}

/*** Place one rendered element inside the statically imported root layout wrapper. */
function wrapRootLayout(element: string): string {
  return `<NavigatorRootLayoutWrapper>\n${element.replace(/^/gmu, '  ')}\n</NavigatorRootLayoutWrapper>`;
}

/*** Declare one generated component that returns the element. */
function renderComponent(modifier: string, name: string, element: string): string {
  return `${modifier}function ${name}() {\n  return (\n${element.replace(/^/gmu, '    ')}\n  );\n}\n`;
}

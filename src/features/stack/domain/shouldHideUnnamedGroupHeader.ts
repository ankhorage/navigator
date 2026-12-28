/*** Keep Expo Router implementation groups from becoming visible Stack headers by default. */
export function shouldHideUnnamedGroupHeader(
  node: NavigatorHeaderNode,
  route: NavigatorHeaderRoute,
): boolean {
  return (
    node.type === 'stack' &&
    route.navigator !== undefined &&
    route.label === undefined &&
    route.stackOptions?.headerShown === undefined &&
    /^\([^/()]+\)$/.test(route.name)
  );
}

type NavigatorHeaderNode = Readonly<{ type: string }>;
type NavigatorHeaderRoute = Readonly<{
  name: string;
  label?: string;
  navigator?: unknown;
  stackOptions?: Readonly<{ headerShown?: boolean }>;
}>;

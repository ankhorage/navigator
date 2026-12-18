/*** The single public Expo Router entry a root navigator resolves for its configured initial route. */
export type RootEntry =
  | {
      /** The initial route is, or resolves through pathless groups to, the public root `/`. */
      readonly kind: 'index';
      /** Route names from the root navigator down to the route that becomes the `index` module. */
      readonly routeNames: readonly string[];
    }
  | {
      readonly href: string;
      /** The initial route resolves to another public path that the root `index` redirects to. */
      readonly kind: 'redirect';
    }
  | { readonly kind: 'index-conflict' }
  | { readonly kind: 'missing-initial-route' }
  | { readonly kind: 'missing-public-path' }
  | { readonly kind: 'unknown-initial-route' };

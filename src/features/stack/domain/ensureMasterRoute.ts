/*** Keep the master below a detail that was entered directly, so back always has its destination. */
export function ensureMasterRoute<
  TState extends {
    readonly routes: readonly { readonly name: string; readonly params?: object }[];
    readonly index?: number;
    readonly key?: string;
  },
>(state: TState, master: string, detail: string): TState {
  const [first] = state.routes;
  if (first?.name !== detail) return state;
  const inherited = Object.entries(first.params ?? {}).filter(([name]) =>
    master.includes(`[${name}]`),
  );
  const anchor = {
    key: `${master}-anchor-${state.key ?? ''}`,
    name: master,
    ...(inherited.length === 0 ? {} : { params: Object.fromEntries(inherited) }),
  };
  return {
    ...state,
    index: (state.index ?? state.routes.length - 1) + 1,
    routes: [anchor, ...state.routes],
  };
}

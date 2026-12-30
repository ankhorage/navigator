/*** Find the nearest navigator, starting at the given one, whose Stack history can be popped. */
export function resolveStackBackTarget<TNavigator extends StackHistoryNavigator<TNavigator>>(
  navigator: TNavigator | undefined,
): TNavigator | undefined {
  if (navigator === undefined) return undefined;
  const state = navigator.getState();
  if (state?.type === 'stack' && (state.index ?? 0) > 0) return navigator;
  return resolveStackBackTarget(navigator.getParent());
}

interface StackHistoryNavigator<TNavigator> {
  getParent(): TNavigator | undefined;
  getState(): undefined | { readonly index?: number; readonly type?: string };
}

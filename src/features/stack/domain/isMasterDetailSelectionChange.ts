/*** Report whether two Stack states differ only by which detail item is focused. */
export function isMasterDetailSelectionChange(
  previous: DetailStackState,
  next: DetailStackState,
  detail: string,
): boolean {
  const before = previous.routes[previous.index];
  const after = next.routes[next.index];
  return previous.index === next.index && before?.name === detail && after?.name === detail;
}

interface DetailStackState {
  readonly index: number;
  readonly routes: readonly { readonly name: string }[];
}

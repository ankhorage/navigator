/***
 * Place every active Stack route. A route keeps its layer across breakpoints, so resizing only moves
 * panes and never remounts a screen.
 */
export function resolveMasterDetailLayers({
  routeNames,
  split,
  master,
  detail,
}: {
  readonly detail: string;
  readonly master: string;
  readonly routeNames: readonly string[];
  readonly split: boolean;
}): readonly MasterDetailLayer[] {
  const top = routeNames.at(-1);
  const paneled = split && (top === master || top === detail);
  return routeNames.map((name, index) => {
    const focused = index === routeNames.length - 1;
    const isMaster = index === 0 && name === master;
    const pane = !paneled ? 'full' : isMaster ? 'master' : name === detail ? 'detail' : 'full';
    const visible = focused || (paneled && isMaster);
    // Own history counts only where the previous entry is actually hidden behind this route.
    const ownHistory = index > 0 && !(paneled && name === detail);
    return { pane, visible, ownHistory };
  });
}

interface MasterDetailLayer {
  readonly ownHistory: boolean;
  readonly pane: 'detail' | 'full' | 'master';
  readonly visible: boolean;
}

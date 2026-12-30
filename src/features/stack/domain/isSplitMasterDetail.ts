import type { MasterDetailRelationship } from '@ankhorage/contracts/navigator';

/*** Report whether a relationship needs split panes at any canonical breakpoint. */
export function isSplitMasterDetail(masterDetail: MasterDetailRelationship | undefined): boolean {
  return masterDetail !== undefined && Object.values(masterDetail.presentation).includes('split');
}

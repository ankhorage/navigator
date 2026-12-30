import { createContext } from 'react';

import type { NavigatorBack } from '../../../../types/masterDetail.js';

/*** Carry the back state of one master-detail pane to the screen rendered inside it. */
export const MasterDetailBackContext = createContext<NavigatorBack | undefined>(undefined);

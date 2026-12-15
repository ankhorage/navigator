import type { NavigatorNode } from '@ankhorage/contracts/navigator';

import type { NavigatorExampleDefinition } from '../../../types/navigatorExamples.js';

import { createExampleDefinition } from './createExampleDefinition.js';
import { createExampleEntryStack } from './createExampleEntryStack.js';
import { createExampleScreenRoute } from './createExampleScreenRoute.js';

/*** Define standalone Drawer compositions without introducing product-flow semantics. */
export function createDrawerNavigatorExamples(): readonly NavigatorExampleDefinition[] {
  return [...createDrawerRootExamples(), ...createStackRootExamples()];
}

/*** Define compositions rooted directly in Drawer. */
function createDrawerRootExamples(): readonly NavigatorExampleDefinition[] {
  return [
    createExampleDefinition(
      'drawer',
      'Drawer',
      'Root Drawer with direct routes and no forced Stack.',
      drawer(),
    ),
    createExampleDefinition(
      'drawer-stack',
      'Drawer → Stack',
      'Drawer whose primary branch owns Stack navigation.',
      drawer(stackRoute('(overview)', 'Overview')),
    ),
    createExampleDefinition(
      'drawer-tabs',
      'Drawer → Tabs',
      'Drawer with a JavaScript bottom Tabs branch.',
      drawer(nested('(workspace)', 'Workspace', tabs('bottom'))),
    ),
    createExampleDefinition(
      'drawer-tabs-stack',
      'Drawer → Tabs → Stack',
      'Drawer with bottom Tabs whose primary branch owns a Stack.',
      drawer(nested('(workspace)', 'Workspace', tabsWithStack('bottom'))),
    ),
    createExampleDefinition(
      'drawer-tabs-top',
      'Drawer → Top Tabs',
      'Drawer with a JavaScript top Tabs branch.',
      drawer(nested('(workspace)', 'Workspace', tabs('top'))),
    ),
  ];
}

/*** Define neutral Stack sequences that lead into Drawer compositions. */
function createStackRootExamples(): readonly NavigatorExampleDefinition[] {
  return [
    createExampleDefinition(
      'stack-drawer',
      'Stack → Drawer',
      'Neutral entry Stack followed by a Drawer.',
      createExampleEntryStack('workspace', 'Workspace', drawer()),
    ),
    createExampleDefinition(
      'stack-drawer-stack',
      'Stack → Drawer → Stack',
      'Neutral entry Stack followed by a Drawer with a Stack branch.',
      createExampleEntryStack(
        'workspace',
        'Workspace',
        drawer(stackRoute('(overview)', 'Overview')),
      ),
    ),
    createExampleDefinition(
      'stack-drawer-tabs',
      'Stack → Drawer → Tabs',
      'Neutral entry Stack followed by Drawer and bottom Tabs.',
      createExampleEntryStack(
        'workspace',
        'Workspace',
        drawer(nested('sections', 'Sections', tabs('bottom'))),
      ),
    ),
    createExampleDefinition(
      'stack-drawer-tabs-stack',
      'Stack → Drawer → Tabs → Stack',
      'Neutral entry Stack followed by Drawer, bottom Tabs, and a branch Stack.',
      createExampleEntryStack(
        'workspace',
        'Workspace',
        drawer(nested('sections', 'Sections', tabsWithStack('bottom'))),
      ),
    ),
  ];
}

/*** Define a Drawer with direct content and an optional leading nested branch. */
function drawer(branch?: NavigatorNode['routes'][number]): NavigatorNode {
  return {
    type: 'drawer',
    routes: [
      ...(branch === undefined ? [createExampleScreenRoute('index', 'Overview')] : [branch]),
      createExampleScreenRoute('settings', 'Settings'),
    ],
  };
}

/*** Define JavaScript Tabs with direct screen routes. */
function tabs(presentation: 'bottom' | 'top'): NavigatorNode {
  return {
    type: 'tabs',
    implementation: 'javascript',
    presentation,
    routes: [
      createExampleScreenRoute('index', 'Overview'),
      createExampleScreenRoute('activity', 'Activity'),
    ],
  };
}

/*** Define JavaScript Tabs whose primary branch owns a Stack. */
function tabsWithStack(presentation: 'bottom' | 'top'): NavigatorNode {
  return {
    type: 'tabs',
    implementation: 'javascript',
    presentation,
    routes: [
      stackRoute('(overview)', 'Overview'),
      createExampleScreenRoute('activity', 'Activity'),
    ],
  };
}

/*** Create one nested Stack route. */
function stackRoute(name: string, label: string): NavigatorNode['routes'][number] {
  return {
    name,
    label,
    navigator: {
      type: 'stack',
      implementation: 'native',
      routes: [
        createExampleScreenRoute('index', 'Overview'),
        createExampleScreenRoute('details', 'Details'),
      ],
    },
  };
}

/*** Create one ordinary nested navigator route. */
function nested(
  name: string,
  label: string,
  navigator: NavigatorNode,
): NavigatorNode['routes'][number] {
  return { name, label, navigator };
}

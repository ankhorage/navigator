import type { NavigatorCliOptions } from '../types/navigatorCli.js';
import type { NavigatorExampleId } from '../types/navigatorExamples.js';

import { assertNavigatorCliOptions } from './assertNavigatorCliOptions.js';
import { isNavigatorExampleId } from './isNavigatorExampleId.js';
import { parseNavigatorCliOptions } from './parseNavigatorCliOptions.js';

/*** Parse the shared example generation and verification command options. */
export function parseNavigatorExampleOptions(argv: readonly string[]): {
  readonly format: NavigatorCliOptions['format'];
  readonly targetDirectory: string;
  readonly id?: NavigatorExampleId;
} {
  const options = parseNavigatorCliOptions(argv);
  assertNavigatorCliOptions(options, ['targetDirectory'], ['id', 'targetDirectory']);
  if (options.id !== undefined && !isNavigatorExampleId(options.id)) {
    throw new Error(`Unknown Navigator example ${JSON.stringify(options.id)}.`);
  }
  if (options.targetDirectory === undefined) throw new Error('Target directory is required.');
  return { format: options.format, id: options.id, targetDirectory: options.targetDirectory };
}

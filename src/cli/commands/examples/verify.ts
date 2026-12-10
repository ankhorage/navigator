import { verifyNavigatorExamplesAsync } from '../../../features/catalog/composition/verifyNavigatorExamplesAsync.js';
import type { NavigatorCliExecution, NavigatorCliRunResult } from '../../../types/navigatorCli.js';
import type { NavigatorExampleVerificationResult } from '../../../types/navigatorExamples.js';
import { parseNavigatorExampleOptions } from '../../../utils/parseNavigatorExampleOptions.js';
import { reportNavigatorCliInputFailure } from '../../../utils/reportNavigatorCliInputFailure.js';
import { reportNavigatorCliResult } from '../../../utils/reportNavigatorCliResult.js';

/*** Verify one or every root example against deterministic generation and lockfile ownership. */
export async function verify(input: NavigatorCliExecution): Promise<NavigatorCliRunResult> {
  try {
    const options = parseNavigatorExampleOptions(input.argv);
    const result: NavigatorExampleVerificationResult = await verifyNavigatorExamplesAsync(
      options.targetDirectory,
      input.cwd,
      options.id,
    );
    const stale = result.examples.filter(({ current }) => !current);
    return reportNavigatorCliResult(
      input,
      options.format,
      'navigator.examples.verify',
      result,
      stale.length === 0
        ? []
        : [
            {
              code: 'stale-examples',
              severity: 'error',
              path: '/examples',
              message: `${stale.length} Navigator example(s) are missing or stale.`,
            },
          ],
      [
        `Examples: ${result.examples.length}`,
        `Current: ${result.examples.length - stale.length}`,
        `Stale: ${stale.length}`,
      ],
    );
  } catch (error) {
    return reportNavigatorCliInputFailure(input, error, 'navigator.examples.verify');
  }
}

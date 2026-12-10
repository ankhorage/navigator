import type { NavigatorCliExecution, NavigatorCliRunResult } from '../../types/navigatorCli.js';
import { assertNavigatorCliOptions } from '../../utils/assertNavigatorCliOptions.js';
import { createNavigatorPlan } from '../../utils/createNavigatorPlan.js';
import { loadNavigatorCliInputAsync } from '../../utils/loadNavigatorCliInputAsync.js';
import { parseNavigatorCliOptions } from '../../utils/parseNavigatorCliOptions.js';
import { reportNavigatorCliInputFailure } from '../../utils/reportNavigatorCliInputFailure.js';
import { reportNavigatorCliResult } from '../../utils/reportNavigatorCliResult.js';

/*** Resolve and print one deterministic Navigator plan and its dependency requirements. */
export async function plan(input: NavigatorCliExecution): Promise<NavigatorCliRunResult> {
  try {
    const options = parseNavigatorCliOptions(input.argv);
    assertNavigatorCliOptions(
      options,
      ['manifestPath', 'platform', 'expoRouterVersion'],
      ['manifestPath', 'customNavigatorsPath', 'platform', 'expoRouterVersion', 'responsiveSize'],
    );
    const loaded = await loadNavigatorCliInputAsync(options, input.cwd, false);
    const plan = createNavigatorPlan(loaded.manifest, loaded.planOptions);
    return reportNavigatorCliResult(
      input,
      options.format,
      'navigator.plan',
      plan,
      plan.diagnostics,
      [
        `Support: ${plan.support}`,
        `Capabilities: ${plan.capabilityIds.join(', ') || 'none'}`,
        'Dependencies:',
        ...plan.dependencies.map(
          ({ packageName, versionRange }) => `- ${packageName}: ${versionRange}`,
        ),
      ],
    );
  } catch (error) {
    return reportNavigatorCliInputFailure(input, error, 'navigator.plan');
  }
}

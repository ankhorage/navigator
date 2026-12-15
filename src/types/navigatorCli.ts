import type {
  NavigatorResponsiveSize,
  NavigatorRuntimePlatform,
} from '@ankhorage/contracts/navigator';

export interface NavigatorCliExecution {
  readonly argv: readonly string[];
  readonly cwd: string;
  readonly writeStderr: (text: string) => void;
  readonly writeStdout: (text: string) => void;
}

export interface NavigatorCliRunResult {
  readonly exitCode: number;
}

export interface NavigatorCliOptions {
  readonly format: 'human' | 'json';
  readonly includeScreenFiles: boolean;
  readonly bindingsPath?: string;
  readonly customNavigatorsPath?: string;
  readonly expoRouterVersion?: string;
  readonly id?: string;
  readonly kind?: 'capability' | 'preset';
  readonly manifestPath?: string;
  readonly platform?: NavigatorRuntimePlatform;
  readonly responsiveSize?: NavigatorResponsiveSize;
  readonly rootDirectory?: string;
  readonly targetDirectory?: string;
}

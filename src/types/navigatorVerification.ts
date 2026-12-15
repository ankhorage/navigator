import type {
  NavigatorCapabilityId,
  NavigatorDiagnostic,
  NavigatorSupportStatus,
  NavigatorVerificationKind,
  NavigatorVerificationStatus,
} from '@ankhorage/contracts/navigator';

export interface NavigatorVerificationResult {
  readonly capabilityIds: readonly NavigatorCapabilityId[];
  readonly checks: readonly {
    readonly kind: NavigatorVerificationKind;
    readonly message: string;
    readonly status: NavigatorVerificationStatus;
  }[];
  readonly deterministic: boolean;
  readonly diagnostics: readonly NavigatorDiagnostic[];
  readonly support: NavigatorSupportStatus;
}

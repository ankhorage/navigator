import type {
  AppNavigatorManifest,
  CustomNavigatorRegistration,
  NavigatorCapabilityId,
  NavigatorDiagnostic,
  NavigatorGeneratedFile,
  NavigatorGenerationBindings,
  NavigatorRuntimePlatform,
  NavigatorSupportStatus,
  NavigatorVerificationKind,
  NavigatorVerificationStatus,
} from '@ankhorage/contracts/navigator';

export type NavigatorExampleId =
  | 'drawer'
  | 'drawer-split-view'
  | 'drawer-stack'
  | 'drawer-tabs'
  | 'drawer-tabs-stack'
  | 'drawer-tabs-top'
  | 'registered-custom'
  | 'slot'
  | 'split-view-three-column'
  | 'split-view-two-column'
  | 'stack'
  | 'stack-drawer'
  | 'stack-drawer-stack'
  | 'stack-drawer-tabs'
  | 'stack-drawer-tabs-stack'
  | 'stack-tabs'
  | 'stack-tabs-stack'
  | 'stack-tabs-top'
  | 'tabs'
  | 'tabs-bottom-tabs-top'
  | 'tabs-split-view'
  | 'tabs-stack';

export interface NavigatorExampleDefinition {
  readonly bindings: NavigatorGenerationBindings;
  readonly description: string;
  readonly id: NavigatorExampleId;
  readonly manifest: AppNavigatorManifest;
  readonly title: string;
  readonly customNavigatorRegistrations?: readonly CustomNavigatorRegistration[];
}

export interface NavigatorExampleTarget {
  readonly capabilityIds: readonly NavigatorCapabilityId[];
  readonly diagnostics: readonly NavigatorDiagnostic[];
  readonly platform: NavigatorRuntimePlatform;
  readonly support: NavigatorSupportStatus;
  readonly verification: readonly {
    readonly kind: NavigatorVerificationKind;
    readonly status: NavigatorVerificationStatus;
  }[];
}

export interface NavigatorExampleDescriptor {
  readonly description: string;
  readonly id: NavigatorExampleId;
  readonly targets: readonly NavigatorExampleTarget[];
  readonly title: string;
}

export interface NavigatorExampleGenerationResult {
  readonly examples: readonly NavigatorExampleDescriptor[];
  readonly files: readonly NavigatorGeneratedFile[];
}

export interface NavigatorExampleVerificationResult {
  readonly examples: readonly {
    readonly changedFiles: readonly string[];
    readonly current: boolean;
    readonly id: NavigatorExampleId;
    readonly missingFiles: readonly string[];
  }[];
  readonly verified: boolean;
}

/** Back availability and action of the screen that reads it, derived from real Stack history. */
export interface NavigatorBack {
  readonly canGoBack: boolean;
  /** Return one Stack entry. Does nothing when `canGoBack` is false. */
  readonly back: () => void;
}

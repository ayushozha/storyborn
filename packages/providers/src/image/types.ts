export type PanelSize =
  | '512x512'
  | '768x768'
  | '1024x1024'
  | '1024x1280'
  | '1280x1024';

export interface PanelOpts {
  size?: PanelSize;
  /**
   * Negative prompt for diffusion models that support it (Replicate, HF, SDXL).
   * Ignored by API-style providers that don't expose it (CogView).
   */
  negativePrompt?: string;
  /** Optional reference / character anchor image as URL or base64. */
  referenceImage?: string;
  /**
   * Locked character visual descriptors that must always be appended to the
   * prompt. Spec.md §13 demands character consistency.
   */
  visualPromptSuffix?: string;
  seed?: number;
  guidanceScale?: number;
  /** Extra knobs each provider may interpret (model-specific overrides). */
  providerOptions?: Record<string, unknown>;
}

export interface EditOpts extends PanelOpts {
  /**
   * Region of the source image to edit, as fractions of width/height.
   * Optional — providers that don't support masking may ignore it.
   */
  mask?: { x: number; y: number; width: number; height: number };
}

export type PanelResultStatus = 'ready' | 'failed' | 'unsupported';

export interface PanelResult {
  status: PanelResultStatus;
  /** http(s) URL or `data:image/...;base64,...` */
  imageUrl?: string;
  prompt: string;
  /** machine identifier of the model used (e.g. cogview-4-250304). */
  model: string;
  /** ms wall-clock duration of the call. */
  durationMs: number;
  /** populated for `failed`. */
  error?: string;
}

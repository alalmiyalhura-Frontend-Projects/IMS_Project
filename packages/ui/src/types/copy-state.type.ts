/**
 * State returned by the useCopyToClipboard hook.
 */
export type CopyState = {
  /**
   * The value that was copied (null if nothing has been copied yet)
   */
  copiedValue: string | null;

  /**
   * Whether the copy operation succeeded
   */
  success: boolean;

  /**
   * Error that occurred during copy (null if no error)
   */
  error: Error | null;
};

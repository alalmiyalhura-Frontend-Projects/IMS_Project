import { toast as sonnerToast } from 'sonner';

import { ToastOptions } from '@/types/toast-options.type';
import { ISonnerConfig } from '@/interfaces/sonner.config.interface';

/**
 * Regex for detecting emoji characters (Unicode property escapes)
 * Matches all modern emojis, including combined and skin-tone variants.
 */
const EMOJI_REGEX = /[\p{Extended_Pictographic}\p{Emoji}]/gu;

/**
 * SonnerService provides a fully-wrapped toast API with:
 * - Global configuration handling
 * - Unicode normalization for emoji-safe text
 * - Helper utilities for sanitization and detection
 * - Class-based instance control
 *
 * This pattern allows multiple isolated toast controllers if needed,
 * or a single global instance via the exported default instance.
 */
export class SonnerService {
  /**
   * Stores the global/default Sonner toaster configuration.
   */
  private config: ISonnerConfig = {
    defaultDuration: 3000,
    expandByDefault: false,
    richColors: true,
    position: 'top-right',
  };

  /**
   * Creates a new SonnerService instance using a static factory.
   *
   * Use this when you need scoped or custom toast controllers.
   *
   * @example
   * const adminToasts = SonnerService.make({ position: "bottom-right" });
   *
   * @param config Optional configuration to initialize the instance
   * @returns A new SonnerService instance
   */
  public static make(config?: Partial<ISonnerConfig>): SonnerService {
    const instance = new SonnerService();
    if (config) instance.setConfig(config);
    return instance;
  }

  /**
   * Updates global Sonner configuration.
   *
   * Allows customizing default toaster behavior for the entire app.
   *
   * @param newConfig Partial configuration to merge into existing config
   */
  public setConfig(newConfig: Partial<ISonnerConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Retrieves the current global Sonner configuration.
   *
   * @returns Copy of internal configuration object
   */
  public getConfig(): ISonnerConfig {
    return { ...this.config };
  }

  /**
   * Ensures proper Unicode rendering for emojis.
   *
   * Converts text to NFC normalization to guarantee consistent emoji behavior
   * across browsers and platforms.
   *
   * @param text Input text string
   * @returns Sanitized text string
   */
  public sanitize(text: string | undefined): string {
    if (!text) return '';
    return text.normalize?.('NFC') ?? text;
  }

  /**
   * Checks whether a string contains any emoji characters.
   *
   * @param text The text to inspect
   * @returns True if emojis detected, otherwise false
   */
  public hasEmoji(text: string | undefined): boolean {
    if (!text) return false;
    return EMOJI_REGEX.test(text);
  }

  /**
   * Applies global configuration to toast options.
   *
   * Per-toast options override global defaults.
   *
   * @param options Optional per-toast overrides
   * @returns Final merged options
   */
  private applyOptions(options?: ToastOptions): ToastOptions {
    return {
      richColors: this.config.richColors,
      duration: this.config.defaultDuration,
      ...(options || {}),
    };
  }

  /**
   * Displays a success toast message.
   *
   * @param message Success message
   * @param options Optional toast configuration
   * @returns Toast ID
   */
  public success(message: string, options?: ToastOptions) {
    return sonnerToast.success(this.sanitize(message), {
      description: options?.description ? this.sanitize(options.description as string) : undefined,
      ...this.applyOptions(options),
    });
  }

  /**
   * Displays an error toast message.
   *
   * @param message Error message
   * @param options Optional toast configuration
   * @returns Toast ID
   */
  public error(message: string, options?: ToastOptions) {
    return sonnerToast.error(this.sanitize(message), {
      description: options?.description ? this.sanitize(options.description as string) : undefined,
      ...this.applyOptions(options),
    });
  }

  /**
   * Displays an informational toast message.
   *
   * @param message Info message
   * @param options Optional toast configuration
   * @returns Toast ID
   */
  public info(message: string, options?: ToastOptions) {
    return sonnerToast.info(this.sanitize(message), {
      description: options?.description ? this.sanitize(options.description as string) : undefined,
      ...this.applyOptions(options),
    });
  }

  /**
   * Displays a warning toast message.
   *
   * @param message Warning message
   * @param options Optional toast configuration
   * @returns Toast ID
   */
  public warning(message: string, options?: ToastOptions) {
    return sonnerToast.warning(this.sanitize(message), {
      description: options?.description ? this.sanitize(options.description as string) : undefined,
      ...this.applyOptions(options),
    });
  }

  /**
   * Displays a loading toast message.
   *
   * Used for long operations until manually cleared.
   *
   * @param message Loading message
   * @param options Optional toast configuration
   * @returns Toast ID
   */
  public loading(message: string, options?: ToastOptions) {
    return sonnerToast.loading(this.sanitize(message), {
      description: options?.description ? this.sanitize(options.description as string) : undefined,
      ...this.applyOptions(options),
    });
  }

  /**
   * Handles promise-based toast states.
   *
   * @param promiseOrFunction Promise or factory
   * @param messages Message definitions for loading/success/error
   * @returns Original promise for chaining
   */
  public promise<T>(
    promiseOrFunction: Promise<T> | (() => Promise<T>),
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: unknown) => string);
    }
  ) {
    // Wrap success as a callable function
    const successFn = (data: T) => {
      if (typeof messages.success === 'function') {
        return this.sanitize(messages.success(data));
      }
      return this.sanitize(messages.success);
    };

    // Wrap error as a callable function
    const errorFn = (err: unknown) => {
      if (typeof messages.error === 'function') {
        return this.sanitize(messages.error(err));
      }
      return this.sanitize(messages.error);
    };

    return sonnerToast.promise(promiseOrFunction, {
      loading: this.sanitize(messages.loading),
      success: successFn,
      error: errorFn,
      ...this.applyOptions(),
    });
  }

  /**
   * Displays a basic toast message with no category.
   *
   * @param message Text content
   * @param options Optional toast configuration
   * @returns Toast ID
   */
  public custom(message: string, options?: ToastOptions) {
    return sonnerToast(this.sanitize(message), {
      description: options?.description ? this.sanitize(options.description as string) : undefined,
      ...this.applyOptions(options),
    });
  }

  /**
   * Dismisses a specific toast or all toasts.
   *
   * @param id Optional toast ID
   */
  public dismiss(id?: string | number) {
    sonnerToast.dismiss(id);
  }

  /**
   * Renders a custom React component inside a toast.
   *
   * @param component ReactNode to render
   * @param options Toast configuration
   * @returns Toast ID
   */
  public render(component: React.ReactNode, options?: ToastOptions) {
    return sonnerToast(component, this.applyOptions(options));
  }
}

/**
 * Default global instance for application-wide usage.
 *
 * Example:
 *   import sonner from "@/utils/sonner.service"
 *   sonner.success("Saved!")
 */
export const sonner = SonnerService.make();

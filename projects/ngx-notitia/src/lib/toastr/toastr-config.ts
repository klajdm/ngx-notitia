import { InjectionToken, TemplateRef, signal } from '@angular/core';

import { Observable, Subject } from 'rxjs';

import { ComponentType } from '../portal/portal';
import { ToastRef } from './toast-ref';

/** Action button rendered inside a toast. */
export interface ToastAction {
  /** button text */
  label: string;
  /** called when the button is clicked */
  onClick?: () => void;
  /**
   * close the toast after the click
   * default: true
   */
  dismiss?: boolean;
}

/** Context passed to `icon` and `template` TemplateRefs (read it with `let-payload` and `let-close="close"`). */
export interface ToastTemplateContext<ConfigPayload = unknown> {
  /** the toast payload */
  $implicit: ConfigPayload | undefined;
  payload: ConfigPayload | undefined;
  /** close the toast */
  close: () => void;
  /** emit a value on the toast `onAction` stream */
  action: (value?: unknown) => void;
}

export type ProgressAnimationType = 'increasing' | 'decreasing';
export type DisableTimeoutType = boolean | 'timeOut' | 'extendedTimeOut';

/**
 * Configuration for an individual toast.
 */
export interface IndividualConfig<ConfigPayload = unknown> {
  /**
   * disable both timeOut and extendedTimeOut
   * default: false
   */
  disableTimeOut: DisableTimeoutType;
  /**
   * toast time to live in milliseconds
   * default: 5000
   */
  timeOut: number;
  /**
   * toast show close button
   * default: false
   */
  closeButton: boolean;
  /**
   * accessible label (aria-label) of the close button, use it to translate
   * default: 'Close'
   */
  closeButtonLabel?: string;
  /**
   * time to close after a user hovers over toast
   * default: 1000
   */
  extendedTimeOut: number;
  /**
   * show toast progress bar
   * default: false
   */
  progressBar: boolean;

  /**
   * changes toast progress bar animation
   * default: decreasing
   */
  progressAnimation: ProgressAnimationType;

  /**
   * render html in toast message (sanitized with Angular DomSanitizer)
   * default: false
   */
  enableHtml: boolean;
  /**
   * css class on toast component
   * default: ngx-notitia
   */
  toastClass: string;
  /**
   * css class on toast container
   * default: toast-top-right
   */
  positionClass: string;
  /**
   * css class on toast title
   * default: toast-title
   */
  titleClass: string;
  /**
   * css class on toast message
   * default: toast-message
   */
  messageClass: string;
  /**
   * animation easing on toast
   * default: ease-in
   */
  easing: string;
  /**
   * animation ease time on toast
   * default: 300
   */
  easeTime: string | number;
  /**
   * clicking on toast dismisses it
   * default: true
   */
  tapToDismiss: boolean;
  /**
   * Angular toast component to be shown
   * default: Toast
   */
  toastComponent?: ComponentType<unknown>;
  /**
   * Helps show toast from a websocket or from event outside Angular
   * default: false
   */
  onActivateTick: boolean;
  /**
   * New toast placement
   * default: true
   */
  newestOnTop: boolean;

  /**
   * Show or hide the toast border
   * default: true
   */
  showBorder: boolean;

  /**
   * Force a color scheme on the toast, overriding page-level theme detection.
   * 'auto' follows the page theme (data-theme, .dark class, or prefers-color-scheme).
   * default: 'auto'
   */
  colorScheme: 'auto' | 'light' | 'dark';

  /**
   * Backdrop blur intensity in pixels.
   * 0 = no blur (clear glass), higher values increase the frosted effect.
   * default: 8
   */
  blur: number;

  /**
   * Glass background opacity from 0 (fully transparent) to 1 (fully frosted).
   * Only the background is affected - text and icons remain fully opaque.
   * default: 1
   */
  backgroundOpacity: number;

  /**
   * Icon shown on the left, replacing the built-in type icon.
   * An image URL (`https://...`, `/img/a.svg`, `data:image/...`) renders an `<img>`,
   * any other string (for example an emoji) renders as text, and a TemplateRef renders your own markup.
   * default: undefined
   */
  icon?: string | TemplateRef<unknown>;
  /**
   * Avatar image URL shown on the left as a circle. Takes precedence over `icon`.
   * default: undefined
   */
  avatar?: string;
  /**
   * Action button (Undo, Retry, ...) rendered under the message.
   * default: undefined
   */
  action?: ToastAction;
  /**
   * TemplateRef rendered in place of the message.
   * default: undefined
   */
  template?: TemplateRef<unknown>;
  /**
   * Pause the countdown while the browser tab is hidden and resume it when it is visible again
   * default: true
   */
  pauseOnPageHidden: boolean;

  /**
   * Payload to pass to the toast component
   */
  payload?: ConfigPayload;
}

export interface ToastrIconClasses {
  error: string;
  info: string;
  success: string;
  warning: string;
  [key: string]: string;
}

/**
 * Global Toast configuration
 * Includes all IndividualConfig
 */
export interface GlobalConfig<C = unknown> extends IndividualConfig<C> {
  /**
   * max toasts opened. Toasts will be queued
   * Zero is unlimited
   * default: 0
   */
  maxOpened: number;
  /**
   * dismiss current toast when max is reached
   * default: false
   */
  autoDismiss: boolean;
  iconClasses: Partial<ToastrIconClasses>;
  /**
   * block duplicate messages
   * default: false
   */
  preventDuplicates: boolean;
  /**
   * display the number of duplicate messages
   * default: false
   */
  countDuplicates: boolean;
  /**
   * Reset toast timeout when there's a duplicate (preventDuplicates needs to be set to true)
   * default: false
   */
  resetTimeoutOnDuplicate: boolean;
  /**
   * consider the title of a toast when checking if duplicate
   * default: false
   */
  includeTitleDuplicates: boolean;
}

/**
 * Everything a toast needs to launch
 */
export class ToastPackage<ConfigPayload = unknown> {
  private _onTap = new Subject<void>();
  private _onAction = new Subject<unknown>();
  private readonly _config;
  private readonly _message;
  private readonly _title;
  private readonly _toastType;

  constructor(
    public toastId: number,
    config: IndividualConfig<ConfigPayload>,
    message: string | null | undefined,
    title: string | undefined,
    toastType: string,
    public toastRef: ToastRef<unknown>,
  ) {
    this._config = signal(config);
    this._message = signal(message);
    this._title = signal(title);
    this._toastType = signal(toastType);
    this.toastRef.afterClosed().subscribe(() => {
      this._onAction.complete();
      this._onTap.complete();
    });
  }

  /** The values below are signals underneath, so toasts re-render when they are updated. */
  get config(): IndividualConfig<ConfigPayload> {
    return this._config();
  }
  set config(value: IndividualConfig<ConfigPayload>) {
    this._config.set(value);
  }
  get message(): string | null | undefined {
    return this._message();
  }
  set message(value: string | null | undefined) {
    this._message.set(value);
  }
  get title(): string | undefined {
    return this._title();
  }
  set title(value: string | undefined) {
    this._title.set(value);
  }
  get toastType(): string {
    return this._toastType();
  }
  set toastType(value: string) {
    this._toastType.set(value);
  }

  /** Fired on click */
  triggerTap(): void {
    this._onTap.next();
    if (this.config.tapToDismiss) {
      this._onTap.complete();
    }
  }

  onTap(): Observable<void> {
    return this._onTap.asObservable();
  }

  /** available for use in custom toast */
  triggerAction(action?: unknown): void {
    this._onAction.next(action);
  }

  onAction(): Observable<unknown> {
    return this._onAction.asObservable();
  }
}

export const DefaultNoComponentGlobalConfig: GlobalConfig = {
  maxOpened: 0,
  autoDismiss: false,
  newestOnTop: true,
  preventDuplicates: false,
  countDuplicates: false,
  resetTimeoutOnDuplicate: false,
  includeTitleDuplicates: false,

  iconClasses: {
    error: 'toast-error',
    info: 'toast-info',
    success: 'toast-success',
    warning: 'toast-warning',
    loading: 'toast-loading',
  },

  // Individual
  closeButton: false,
  closeButtonLabel: 'Close',
  disableTimeOut: false,
  timeOut: 5000,
  extendedTimeOut: 1000,
  enableHtml: false,
  progressBar: false,
  toastClass: 'ngx-notitia',
  positionClass: 'toast-top-right',
  titleClass: 'toast-title',
  messageClass: 'toast-message',
  easing: 'ease-in',
  easeTime: 300,
  tapToDismiss: true,
  onActivateTick: false,
  progressAnimation: 'decreasing',
  showBorder: true,
  colorScheme: 'auto',
  blur: 8,
  backgroundOpacity: 1,
  pauseOnPageHidden: true,
};

export interface ToastToken {
  default: GlobalConfig;
  config: Partial<GlobalConfig>;
}

export const TOAST_CONFIG = new InjectionToken<ToastToken>('ToastConfig');

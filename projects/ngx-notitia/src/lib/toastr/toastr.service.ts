import {
  ComponentRef,
  Injectable,
  Injector,
  NgZone,
  SecurityContext,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

import { Observable } from 'rxjs';

import { Overlay } from '../overlay/overlay';
import { ComponentPortal } from '../portal/portal';
import { ToastRef, type ToastDismissReason } from './toast-ref';
import { ToastContainerDirective } from './toast.directive';
import {
  GlobalConfig,
  IndividualConfig,
  ToastPackage,
  ToastToken,
  TOAST_CONFIG,
} from './toastr-config';
import type { ToastBase } from './base-toast/base-toast.component';
import { NGX_NOTITIA_VERSION } from '../version';

export interface ActiveToast<C> {
  /** Your Toast ID. Use this to close it individually */
  toastId: number;
  /** the title of your toast. Stored to prevent duplicates */
  title: string;
  /** the message of your toast. Stored to prevent duplicates */
  message: string;
  /** a reference to the component see portal.ts */
  portal: ComponentRef<C>;
  /** a reference to your toast */
  toastRef: ToastRef<C>;
  /** triggered when toast is active */
  onShown: Observable<void>;
  /** triggered when toast is destroyed */
  onHidden: Observable<void>;
  /** triggered when toast is destroyed, with the reason it was dismissed */
  onDismissed: Observable<ToastDismissReason>;
  /** triggered on toast click */
  onTap: Observable<void>;
  /** available for your use in custom toast */
  onAction: Observable<unknown>;
}

/** Changes applied by {@link ToastrService.update} */
export interface ToastUpdate<ConfigPayload = unknown> {
  message?: string;
  title?: string;
  /** toast type: `'success'`, `'error'`, `'info'`, `'warning'`, `'loading'` or a custom CSS class */
  type?: string;
  /** options to change on the toast, for example `{ timeOut: 3000 }` */
  config?: Partial<IndividualConfig<ConfigPayload>>;
}

/** Messages for {@link ToastrService.promise} */
export interface PromiseToastMessages<T = unknown> {
  title?: string;
  loading: string;
  success: string | ((value: T) => string);
  error: string | ((error: unknown) => string);
}

@Injectable({ providedIn: 'root' })
export class ToastrService {
  private overlay = inject(Overlay);
  private _injector = inject(Injector);
  private sanitizer = inject(DomSanitizer);
  private ngZone = inject(NgZone);

  /** Resolved global config. The reference is fixed; individual options may be tweaked at runtime. */
  readonly toastrConfig: GlobalConfig;
  private _currentlyActive = 0;
  private _toasts: ActiveToast<unknown>[] = [];
  overlayContainer?: ToastContainerDirective;
  previousToastMessage: string | undefined;
  private index = 0;
  private _packages = new Map<number, ToastPackage>();
  private _toastList = signal<readonly ActiveToast<unknown>[]>([]);
  private _activeCount = signal(0);
  /** Signal with the toasts that are open or queued, for building your own UI. */
  readonly toastList = this._toastList.asReadonly();
  /** Signal with the number of toasts currently counted as open. */
  readonly activeCount = this._activeCount.asReadonly();
  /** Signal that is true while at least one toast is open or queued. */
  readonly hasToasts = computed(() => this._toastList().length > 0);
  /** ids of toasts waiting in the queue (created but not yet counted as open) */
  private queued = new Set<number>();

  /** Number of toasts currently counted as open (queued toasts are not included). */
  get currentlyActive(): number {
    return this._currentlyActive;
  }

  /** Read-only view of the toasts that are open or queued. */
  get toasts(): readonly ActiveToast<unknown>[] {
    return this._toasts;
  }

  constructor() {
    const token = inject<ToastToken>(TOAST_CONFIG);

    this.toastrConfig = {
      ...token.default,
      ...token.config,
    };
    if (token.config.iconClasses) {
      this.toastrConfig.iconClasses = {
        ...token.default.iconClasses,
        ...token.config.iconClasses,
      };
    }

    if (typeof window !== 'undefined') {
      (window as Window & { ngxNotitia?: string })['ngxNotitia'] = NGX_NOTITIA_VERSION;
    }
  }
  /** show toast */
  show<C extends ToastBase = ToastBase, ConfigPayload = unknown>(
    message?: string,
    title?: string,
    override: Partial<IndividualConfig<ConfigPayload>> = {},
    type = '',
  ) {
    return this._preBuildNotification(
      type,
      message,
      title,
      this.applyConfig(override),
    ) as ActiveToast<C> | null;
  }
  /** show successful toast */
  success<ConfigPayload = unknown>(
    message?: string,
    title?: string,
    override: Partial<IndividualConfig<ConfigPayload>> = {},
  ) {
    const type = this.toastrConfig.iconClasses.success || '';
    return this._preBuildNotification(type, message, title, this.applyConfig(override));
  }
  /** show error toast */
  error<ConfigPayload = unknown>(
    message?: string,
    title?: string,
    override: Partial<IndividualConfig<ConfigPayload>> = {},
  ) {
    const type = this.toastrConfig.iconClasses.error || '';
    return this._preBuildNotification(type, message, title, this.applyConfig(override));
  }
  /** show info toast */
  info<ConfigPayload = unknown>(
    message?: string,
    title?: string,
    override: Partial<IndividualConfig<ConfigPayload>> = {},
  ) {
    const type = this.toastrConfig.iconClasses.info || '';
    return this._preBuildNotification(type, message, title, this.applyConfig(override));
  }
  /** show warning toast */
  warning<ConfigPayload = unknown>(
    message?: string,
    title?: string,
    override: Partial<IndividualConfig<ConfigPayload>> = {},
  ) {
    const type = this.toastrConfig.iconClasses.warning || '';
    return this._preBuildNotification(type, message, title, this.applyConfig(override));
  }
  /**
   * Show a loading toast. It stays until it is cleared or {@link update}d, for example to
   * a success toast once the work is done.
   */
  loading<ConfigPayload = unknown>(
    message?: string,
    title?: string,
    override: Partial<IndividualConfig<ConfigPayload>> = {},
  ) {
    const type = this.toastrConfig.iconClasses['loading'] || '';
    return this._preBuildNotification(
      type,
      message,
      title,
      this.applyConfig({
        disableTimeOut: true,
        tapToDismiss: false,
        closeButton: false,
        progressBar: false,
        ...override,
      }),
    );
  }
  /**
   * Change the message, title, type or options of an open toast and restart its countdown.
   * Returns the toast, or null when it is no longer open.
   */
  update<ConfigPayload = unknown>(
    toastId: number,
    changes: ToastUpdate<ConfigPayload>,
  ): ActiveToast<unknown> | null {
    const found = this._findToast(toastId);
    const pkg = this._packages.get(toastId);
    if (!found || !pkg) {
      return null;
    }
    const toast = found.activeToast;
    const config = { ...pkg.config, ...changes.config } as IndividualConfig;
    if (changes.message !== undefined) {
      pkg.message = config.enableHtml
        ? this.sanitizer.sanitize(SecurityContext.HTML, changes.message)
        : changes.message;
      toast.message = changes.message;
    }
    if (changes.title !== undefined) {
      pkg.title = changes.title;
      toast.title = changes.title;
    }
    if (changes.type !== undefined) {
      pkg.toastType = this.toastrConfig.iconClasses[changes.type] || changes.type;
    }
    if (changes.config) {
      pkg.config = config;
    }
    toast.toastRef.restart();
    return toast;
  }
  /**
   * Show a loading toast while a promise is pending, then turn it into a
   * success or error toast. Resolves/rejects with the original promise result.
   */
  promise<T, ConfigPayload = unknown>(
    promise: Promise<T>,
    messages: PromiseToastMessages<T>,
    override: Partial<IndividualConfig<ConfigPayload>> = {},
  ): Promise<T> {
    const loading = this.loading(messages.loading, messages.title, override);
    const settle = (kind: 'success' | 'error', text: string) => {
      const updated =
        loading &&
        this.update(loading.toastId, {
          message: text,
          title: messages.title ?? '',
          type: kind,
          // back to the regular options of this toast
          config: this.applyConfig(override),
        });
      // the loading toast was dismissed meanwhile, still tell the user how it ended
      if (!updated) this[kind](text, messages.title, override);
    };
    return promise.then(
      value => {
        settle(
          'success',
          typeof messages.success === 'function' ? messages.success(value) : messages.success,
        );
        return value;
      },
      (error: unknown) => {
        settle(
          'error',
          typeof messages.error === 'function' ? messages.error(error) : messages.error,
        );
        throw error;
      },
    );
  }
  /**
   * Remove all or a single toast by id
   */
  clear(toastId?: number) {
    // Call every toastRef manualClose function
    for (const toast of this._toasts) {
      if (toastId !== undefined) {
        if (toast.toastId === toastId) {
          toast.toastRef.manualClose();
          return;
        }
      } else {
        toast.toastRef.manualClose();
      }
    }
  }
  /**
   * Remove and destroy a single toast by id
   */
  remove(toastId: number) {
    const found = this._findToast(toastId);
    if (!found) {
      return false;
    }
    found.activeToast.toastRef.close();
    this._toasts.splice(found.index, 1);
    this._packages.delete(toastId);
    // only toasts that were counted as open free up a slot; queued ones never took one
    if (!this.queued.delete(toastId)) {
      this._currentlyActive = Math.max(0, this._currentlyActive - 1);
    }
    const max = this.toastrConfig.maxOpened;
    if (max) {
      for (const toast of this._toasts) {
        if (this._currentlyActive >= max) break;
        if (this.queued.delete(toast.toastId)) {
          this._currentlyActive++;
          toast.toastRef.activate();
        }
      }
    }
    this._sync();
    return true;
  }

  /**
   * Determines if toast message is already shown
   */
  findDuplicate(title = '', message = '', resetOnDuplicate: boolean, countDuplicates: boolean) {
    const { includeTitleDuplicates } = this.toastrConfig;

    for (const toast of this._toasts) {
      const hasDuplicateTitle = includeTitleDuplicates && toast.title === title;
      if ((!includeTitleDuplicates || hasDuplicateTitle) && toast.message === message) {
        toast.toastRef.onDuplicate(resetOnDuplicate, countDuplicates);
        return toast;
      }
    }

    return null;
  }

  /** publish the current state through the public signals */
  private _sync() {
    this._toastList.set([...this._toasts]);
    this._activeCount.set(this._currentlyActive);
  }

  /** create a clone of global config and apply individual settings */
  private applyConfig(override: Partial<IndividualConfig> = {}): GlobalConfig {
    return { ...this.toastrConfig, ...override };
  }

  /**
   * Find toast object by id
   */
  private _findToast(toastId: number): { index: number; activeToast: ActiveToast<unknown> } | null {
    for (let i = 0; i < this._toasts.length; i++) {
      if (this._toasts[i].toastId === toastId) {
        return { index: i, activeToast: this._toasts[i] };
      }
    }
    return null;
  }

  /**
   * Determines the need to run inside angular's zone then builds the toast
   */
  private _preBuildNotification(
    toastType: string,
    message: string | undefined,
    title: string | undefined,
    config: GlobalConfig,
  ): ActiveToast<unknown> | null {
    if (config.onActivateTick) {
      return this.ngZone.run(() => this._buildNotification(toastType, message, title, config));
    }
    return this._buildNotification(toastType, message, title, config);
  }

  /**
   * Creates and attaches toast data to component
   * returns the active toast, or in case preventDuplicates is enabled the original/non-duplicate active toast.
   */
  private _buildNotification(
    toastType: string,
    message: string | undefined,
    title: string | undefined,
    config: GlobalConfig,
  ): ActiveToast<unknown> | null {
    if (!config.toastComponent) {
      throw new Error('toastComponent required');
    }
    // max opened and auto dismiss = true
    // if timeout = 0 resetting it would result in setting this.hideTime = Date.now(). Hence, we only want to reset timeout if there is
    // a timeout at all
    const duplicate = this.findDuplicate(
      title,
      message,
      config.preventDuplicates && config.resetTimeoutOnDuplicate && config.timeOut > 0,
      config.preventDuplicates && config.countDuplicates,
    );
    if (
      ((this.toastrConfig.includeTitleDuplicates && title) || message) &&
      config.preventDuplicates &&
      duplicate !== null
    ) {
      return duplicate;
    }

    this.previousToastMessage = message;
    let keepInactive = false;
    if (this.toastrConfig.maxOpened && this._currentlyActive >= this.toastrConfig.maxOpened) {
      keepInactive = true;
      this.queued.add(this.index + 1);
      if (this.toastrConfig.autoDismiss) {
        this._toasts[0].toastRef.setDismissReason('replaced');
        this.clear(this._toasts[0].toastId);
      }
    }

    const overlayRef = this.overlay.create(config.positionClass, this.overlayContainer);
    this.index = this.index + 1;
    let sanitizedMessage: string | undefined | null = message;
    if (message && config.enableHtml) {
      sanitizedMessage = this.sanitizer.sanitize(SecurityContext.HTML, message);
    }

    const toastRef = new ToastRef(overlayRef);
    const toastPackage = new ToastPackage(
      this.index,
      config,
      sanitizedMessage,
      title,
      toastType,
      toastRef,
    );

    /** New injector that contains an instance of `ToastPackage`. */
    const providers = [{ provide: ToastPackage, useValue: toastPackage }];
    const toastInjector = Injector.create({ providers, parent: this._injector });

    const component = new ComponentPortal(config.toastComponent, toastInjector);
    const portal = overlayRef.attach(component, config.newestOnTop);
    toastRef.componentInstance = portal.instance;
    const ins: ActiveToast<unknown> = {
      toastId: this.index,
      title: title || '',
      message: message || '',
      toastRef,
      onShown: toastRef.afterActivate(),
      onHidden: toastRef.afterClosed(),
      onDismissed: toastRef.afterDismissed(),
      onTap: toastPackage.onTap(),
      onAction: toastPackage.onAction(),
      portal,
    };

    if (!keepInactive) {
      this._currentlyActive = this._currentlyActive + 1;
      setTimeout(() => {
        ins.toastRef.activate();
      }, 0);
    }

    this._toasts.push(ins);
    this._packages.set(this.index, toastPackage as ToastPackage);
    this._sync();
    return ins;
  }
}

/** Inject the {@link ToastrService}. Shorthand for `inject(ToastrService)`. */
export function injectToastr(): ToastrService {
  return inject(ToastrService);
}

import {
  ApplicationRef,
  ElementRef,
  ChangeDetectionStrategy,
  Component,
  SecurityContext,
  computed,
  inject,
  linkedSignal,
  signal,
  type OnDestroy,
} from '@angular/core';
import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { ToastPackage, type IndividualConfig, type ToastTemplateContext } from '../toastr-config';
import type { ToastDismissReason } from '../toast-ref';
import { ToastrService } from '../toastr.service';
import type { Subscription } from 'rxjs';
import { TimeoutsService } from '../../timeouts.service';

/** values that are loaded as an image rather than shown as text */
const IMAGE_SOURCE = /^(https?:|data:image\/|blob:|\/|\.{1,2}\/)/i;

@Component({
  selector: '[toast-component]',
  templateUrl: './base-toast.component.html',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'toastClasses()',
    '[style.display]': 'displayStyle()',
    '[style.--nt-border-width]': 'options().showBorder ? null : "0"',
    '[attr.data-color-scheme]': 'options().colorScheme !== "auto" ? options().colorScheme : null',
    '[style.--nt-blur]': 'options().blur + "px"',
    '[style.--nt-bg-opacity]': 'options().backgroundOpacity',
    '(mouseenter)': 'stickAround()',
    '(mouseleave)': 'delayedHideToast()',
    '(focusin)': 'stickAround()',
    '(focusout)': 'onFocusOut($event)',
    '(keydown.escape)': "remove('escape')",
    '(document:visibilitychange)': 'onVisibilityChange()',
    '(click)': 'tapToast()',
    '(touchstart)': 'onTouchStart($event)',
    '(touchmove)': 'onTouchMove($event)',
    '(touchend)': 'onTouchEnd()',
  },
})
export class ToastBase<ConfigPayload = unknown> implements OnDestroy {
  public toastPackage = inject(ToastPackage);
  protected toastrService = inject(ToastrService);
  protected appRef = inject(ApplicationRef);
  protected timeoutsService = inject(TimeoutsService);
  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _document = inject(DOCUMENT);

  duplicatesCount!: number;
  protected hideTime!: number;
  /** time left on the countdown while the page is hidden */
  private pausedRemaining: number | null = null;

  /** width of progress bar */
  readonly width = signal(-1);
  readonly state = signal<'inactive' | 'active' | 'removed'>('inactive');
  /** hides component when waiting to be displayed */
  readonly displayStyle = computed(() => (this.state() === 'inactive' ? 'none' : undefined));
  readonly message = computed(() => this.toastPackage.message);
  readonly title = computed(() => this.toastPackage.title);
  readonly options = linkedSignal<IndividualConfig<ConfigPayload>>(() => this.toastPackage.config);
  readonly originalTimeout = computed(() => this.toastPackage.config.timeOut);
  /** errors and warnings interrupt screen readers, everything else is announced politely */
  readonly ariaRole = computed(() => {
    const type = this.toastPackage.toastType;
    const icons = this.toastrService.toastrConfig.iconClasses;
    return type && (type === icons.error || type === icons.warning) ? 'alert' : 'status';
  });
  readonly toastClasses = computed(() => {
    const { toastType, config } = this.toastPackage;
    const visual = config.avatar ? ' toast-has-avatar' : config.icon ? ' toast-has-icon' : '';
    return `${toastType} ${config.toastClass}${visual}`;
  });
  /** what to render in the icon slot: an image, plain text/emoji or a template */
  readonly icon = computed(() => {
    const { icon, avatar } = this.options();
    if (avatar || !icon) return null;
    if (typeof icon !== 'string') return { template: icon };
    return IMAGE_SOURCE.test(icon) ? { url: icon } : { text: icon };
  });
  readonly templateContext = computed<ToastTemplateContext<ConfigPayload>>(() => {
    const payload = this.options().payload;
    return {
      $implicit: payload,
      payload,
      close: () => this.remove('manual'),
      action: (value?: unknown) => this.toastPackage.triggerAction(value),
    };
  });

  protected timeout: number | undefined;
  protected intervalId: number | undefined;

  private touchStartX = 0;
  protected _swipeDeltaX = 0;
  private readonly SWIPE_THRESHOLD = 80;

  private sanitizer = inject(DomSanitizer);

  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.touches[0].clientX;
    this._swipeDeltaX = 0;
  }

  onTouchMove(event: TouchEvent): void {
    this._swipeDeltaX = event.touches[0].clientX - this.touchStartX;
    this.applySwipeTranslate(this._swipeDeltaX);
  }

  onTouchEnd(): void {
    if (Math.abs(this._swipeDeltaX) >= this.SWIPE_THRESHOLD) {
      this.swipeRemove(this._swipeDeltaX);
    } else {
      this.resetSwipeTranslate();
    }
    this.touchStartX = 0;
    this._swipeDeltaX = 0;
  }

  /** hook for subclasses, no-op without animation */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  protected applySwipeTranslate(_delta: number): void {}
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  protected resetSwipeTranslate(): void {}
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected swipeRemove(_delta: number): void {
    this.remove('swipe');
  }

  readonly safeHtmlMessage = computed(() =>
    this.sanitizer.sanitize(SecurityContext.HTML, this.toastPackage.message ?? ''),
  );

  protected afterActivateSubscription!: Subscription;
  protected manualClosedSubscription!: Subscription;
  protected timeoutResetSubscription!: Subscription;
  protected countDuplicateSubscription!: Subscription;
  protected restartSubscription!: Subscription;

  constructor() {
    this.afterActivateSubscription = this.toastPackage.toastRef.afterActivate().subscribe(() => {
      this.activateToast();
    });
    this.manualClosedSubscription = this.toastPackage.toastRef.manualClosed().subscribe(() => {
      this.remove();
    });
    this.timeoutResetSubscription = this.toastPackage.toastRef.timeoutReset().subscribe(() => {
      this.resetTimeout();
    });
    this.restartSubscription = this.toastPackage.toastRef.restarted().subscribe(() => {
      this.restartTimer();
    });
    this.countDuplicateSubscription = this.toastPackage.toastRef
      .countDuplicate()
      .subscribe(count => {
        this.duplicatesCount = count;
      });
  }

  public ngOnDestroy(): void {
    this.afterActivateSubscription.unsubscribe();
    this.manualClosedSubscription.unsubscribe();
    this.timeoutResetSubscription.unsubscribe();
    this.countDuplicateSubscription.unsubscribe();
    this.restartSubscription.unsubscribe();

    clearInterval(this.intervalId);
    clearTimeout(this.timeout);
  }

  /**
   * activates toast and sets timeout
   */
  activateToast() {
    this.state.set('active');
    this.startTimer();
  }

  /** starts the countdown, unless timeouts are disabled for this toast */
  private startTimer() {
    const options = this.options();
    if (
      !(options.disableTimeOut === true || options.disableTimeOut === 'timeOut') &&
      options.timeOut
    ) {
      this.timeout = this.timeoutsService.setTimeout(() => this.remove('timeout'), options.timeOut);
      this.hideTime = new Date().getTime() + options.timeOut;
      if (options.progressBar) {
        this.intervalId = this.timeoutsService.setInterval(() => this.updateProgress(), 10);
      }
    }
  }

  /** restarts the countdown after the toast was updated */
  restartTimer() {
    clearTimeout(this.timeout);
    clearInterval(this.intervalId);
    this.pausedRemaining = null;
    this.hideTime = 0;
    this.width.set(-1);
    if (this.state() === 'active') this.startTimer();
  }

  /** pauses the countdown while the page is hidden (see `pauseOnPageHidden`) */
  onVisibilityChange() {
    if (!this.options().pauseOnPageHidden) return;

    if (this._document.hidden) {
      if (this.state() !== 'active' || !this.hideTime || this.pausedRemaining !== null) return;
      const remaining = this.hideTime - new Date().getTime();
      if (remaining <= 0) return;
      this.pausedRemaining = remaining;
      clearTimeout(this.timeout);
      clearInterval(this.intervalId);
    } else if (this.pausedRemaining !== null) {
      const remaining = this.pausedRemaining;
      this.pausedRemaining = null;
      this.timeout = this.timeoutsService.setTimeout(() => this.remove('timeout'), remaining);
      this.hideTime = new Date().getTime() + remaining;
      if (this.options().progressBar) {
        this.intervalId = this.timeoutsService.setInterval(() => this.updateProgress(), 10);
      }
    }
  }

  /**
   * updates progress bar width
   */
  updateProgress() {
    const options = this.options();

    if (this.width() === 0 || this.width() === 100 || !options.timeOut) {
      return;
    }
    const now = new Date().getTime();
    const remaining = this.hideTime - now;
    this.width.set((remaining / options.timeOut) * 100);
    if (options.progressAnimation === 'increasing') {
      this.width.update(width => 100 - width);
    }
    if (this.width() <= 0) {
      this.width.set(0);
    }
    if (this.width() >= 100) {
      this.width.set(100);
    }
  }

  resetTimeout() {
    const options = this.options();
    clearTimeout(this.timeout);
    clearInterval(this.intervalId);
    this.state.set('active');
    this.pausedRemaining = null;

    this.options.update(options => ({ ...options, timeOut: this.originalTimeout() }));
    this.timeout = this.timeoutsService.setTimeout(
      () => this.remove('timeout'),
      this.originalTimeout(),
    );
    this.hideTime = new Date().getTime() + (this.originalTimeout() || 0);
    this.width.set(-1);
    if (options.progressBar)
      this.intervalId = this.timeoutsService.setInterval(() => this.updateProgress(), 10);
  }

  /**
   * tells toastrService to remove this toast after animation time
   */
  remove(reason: ToastDismissReason = 'manual') {
    if (this.state() === 'removed') return;

    this.toastPackage.toastRef.setDismissReason(reason);
    this.pausedRemaining = null;
    clearTimeout(this.timeout);
    this.state.set('removed');
    this.timeout = this.timeoutsService.setTimeout(() =>
      this.toastrService.remove(this.toastPackage.toastId),
    );
  }

  tapToast() {
    if (this.state() === 'removed') return;

    this.toastPackage.triggerTap();
    if (this.options().tapToDismiss) {
      this.remove('tap');
    }
  }

  /** click on the action button */
  runAction(event: Event) {
    event.stopPropagation();
    const action = this.options().action;
    if (!action) return;
    action.onClick?.();
    this.toastPackage.triggerAction();
    if (action.dismiss !== false) {
      this.remove('action');
    }
  }

  stickAround() {
    if (this.state() === 'removed') return;

    if (this.options().disableTimeOut !== 'extendedTimeOut') {
      this.pausedRemaining = null;
      clearTimeout(this.timeout);
      this.options.update(options => ({ ...options, timeOut: 0 }));
      this.hideTime = 0;

      // disable progressBar
      clearInterval(this.intervalId);
      this.width.set(0);
    }
  }

  /** resume the countdown once keyboard focus leaves the toast (WCAG 2.2.1) */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && this._host.nativeElement.contains(next)) return;
    this.delayedHideToast();
  }

  delayedHideToast() {
    const options = this.options();
    if (
      options.disableTimeOut === true ||
      options.disableTimeOut === 'extendedTimeOut' ||
      options.extendedTimeOut === 0 ||
      this.state() === 'removed'
    ) {
      return;
    }
    // a sticky toast (timeOut: 0) must stay until dismissed, hover must not start a countdown.
    // disableTimeOut: 'timeOut' is the explicit "hover then hide" mode and is kept.
    if (!this.originalTimeout() && options.disableTimeOut !== 'timeOut') {
      return;
    }
    const extendedTimeOut = options.extendedTimeOut;
    this.timeout = this.timeoutsService.setTimeout(() => this.remove('timeout'), extendedTimeOut);
    this.options.update(options => ({ ...options, timeOut: extendedTimeOut }));
    this.hideTime = new Date().getTime() + (extendedTimeOut || 0);
    this.width.set(-1);
    if (options.progressBar) {
      this.intervalId = this.timeoutsService.setInterval(() => this.updateProgress(), 10);
    }
  }
}

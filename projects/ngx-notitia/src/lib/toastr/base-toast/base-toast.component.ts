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
import { DomSanitizer } from '@angular/platform-browser';
import { ToastPackage, type IndividualConfig } from '../toastr-config';
import { ToastrService } from '../toastr.service';
import type { Subscription } from 'rxjs';
import { TimeoutsService } from '../../timeouts.service';

@Component({
  selector: '[toast-component]',
  templateUrl: './base-toast.component.html',
  standalone: true,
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
    '(keydown.escape)': 'remove()',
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

  duplicatesCount!: number;
  protected hideTime!: number;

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
  readonly toastClasses = computed(
    () => `${this.toastPackage.toastType} ${this.toastPackage.config.toastClass}`,
  );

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
    this.remove();
  }

  readonly safeHtmlMessage = computed(() =>
    this.sanitizer.sanitize(SecurityContext.HTML, this.toastPackage.message ?? ''),
  );

  protected afterActivateSubscription!: Subscription;
  protected manualClosedSubscription!: Subscription;
  protected timeoutResetSubscription!: Subscription;
  protected countDuplicateSubscription!: Subscription;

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

    clearInterval(this.intervalId);
    clearTimeout(this.timeout);
  }

  /**
   * activates toast and sets timeout
   */
  activateToast() {
    const options = this.options();
    this.state.set('active');

    if (
      !(options.disableTimeOut === true || options.disableTimeOut === 'timeOut') &&
      options.timeOut
    ) {
      this.timeout = this.timeoutsService.setTimeout(() => this.remove(), options.timeOut);
      this.hideTime = new Date().getTime() + options.timeOut;
      if (options.progressBar) {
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

    this.options.update(options => ({ ...options, timeOut: this.originalTimeout() }));
    this.timeout = this.timeoutsService.setTimeout(() => this.remove(), this.originalTimeout());
    this.hideTime = new Date().getTime() + (this.originalTimeout() || 0);
    this.width.set(-1);
    if (options.progressBar)
      this.intervalId = this.timeoutsService.setInterval(() => this.updateProgress(), 10);
  }

  /**
   * tells toastrService to remove this toast after animation time
   */
  remove() {
    if (this.state() === 'removed') return;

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
      this.remove();
    }
  }

  stickAround() {
    if (this.state() === 'removed') return;

    if (this.options().disableTimeOut !== 'extendedTimeOut') {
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
    this.timeout = this.timeoutsService.setTimeout(() => this.remove(), extendedTimeOut);
    this.options.update(options => ({ ...options, timeOut: extendedTimeOut }));
    this.hideTime = new Date().getTime() + (extendedTimeOut || 0);
    this.width.set(-1);
    if (options.progressBar) {
      this.intervalId = this.timeoutsService.setInterval(() => this.updateProgress(), 10);
    }
  }
}

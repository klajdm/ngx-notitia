import { Observable, Subject } from 'rxjs';
import { OverlayRef } from '../overlay/overlay-ref';

/** Why a toast was dismissed, see {@link ActiveToast.onDismissed}. */
export type ToastDismissReason =
  | 'timeout'
  | 'tap'
  | 'close-button'
  | 'escape'
  | 'swipe'
  | 'action'
  | 'replaced'
  | 'manual';

/**
 * Reference to a toast opened via the Toastr service.
 */
export class ToastRef<T> {
  /** The instance of component opened into the toast. */
  componentInstance!: T;

  /** Count of duplicates of this toast */
  private duplicatesCount = 0;

  /** Subject for notifying the user that the toast has finished closing. */
  private _afterClosed = new Subject<void>();
  /** triggered when toast is activated */
  private _activate = new Subject<void>();
  private _activated = false;
  /** notifies the toast that it should close before the timeout */
  private _manualClose = new Subject<void>();
  /** notifies the toast that it should reset the timeouts */
  private _resetTimeout = new Subject<void>();
  /** emits the reason once the toast is closed */
  private _dismissed = new Subject<ToastDismissReason>();
  private _dismissReason: ToastDismissReason | undefined;
  /** notifies the toast that its content or config changed and the countdown must restart */
  private _restart = new Subject<void>();
  /** notifies the toast that it should count a duplicate toast */
  private _countDuplicate = new Subject<number>();

  constructor(private _overlayRef: OverlayRef) {}

  /** Why the toast was (or will be) dismissed. The first reason that is set wins. */
  get dismissReason(): ToastDismissReason {
    return this._dismissReason ?? 'manual';
  }

  setDismissReason(reason: ToastDismissReason): void {
    this._dismissReason ??= reason;
  }

  /** Emits the dismiss reason when the toast is finished closing, then completes. */
  afterDismissed(): Observable<ToastDismissReason> {
    return this._dismissed.asObservable();
  }

  /** Restart the countdown after the toast was updated. */
  restart(): void {
    this._restart.next();
  }

  restarted(): Observable<void> {
    return this._restart.asObservable();
  }

  manualClose() {
    this._manualClose.next();
    this._manualClose.complete();
  }

  manualClosed(): Observable<unknown> {
    return this._manualClose.asObservable();
  }

  timeoutReset(): Observable<unknown> {
    return this._resetTimeout.asObservable();
  }

  countDuplicate(): Observable<number> {
    return this._countDuplicate.asObservable();
  }

  /**
   * Close the toast.
   */
  close(): void {
    this._overlayRef.detach();
    this._afterClosed.next();
    this._dismissed.next(this.dismissReason);
    this._dismissed.complete();
    this._restart.complete();
    this._manualClose.next();
    this._afterClosed.complete();
    this._manualClose.complete();
    this._activate.complete();
    this._resetTimeout.complete();
    this._countDuplicate.complete();
  }

  /** Gets an observable that is notified when the toast is finished closing. */
  afterClosed(): Observable<void> {
    return this._afterClosed.asObservable();
  }

  isInactive() {
    return !this._activated;
  }

  activate() {
    this._activated = true;
    this._activate.next();
    this._activate.complete();
  }

  /** Gets an observable that is notified when the toast has started opening. */
  afterActivate(): Observable<void> {
    return this._activate.asObservable();
  }

  /** Reset the toast timouts and count duplicates */
  onDuplicate(resetTimeout: boolean, countDuplicate: boolean) {
    if (resetTimeout) {
      this._resetTimeout.next();
    }
    if (countDuplicate) {
      this._countDuplicate.next(++this.duplicatesCount);
    }
  }
}

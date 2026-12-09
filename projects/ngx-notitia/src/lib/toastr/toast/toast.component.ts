import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ToastBase } from '../base-toast/base-toast.component';
import type { ToastDismissReason } from '../toast-ref';

@Component({
  selector: '[toast-component]',
  templateUrl: '../base-toast/base-toast.component.html',
  styleUrl: './toast.component.scss',
  host: {
    '[style.--animation-easing]': 'params.easing',
    '[style.--animation-duration]': 'params.easeTime + "ms"',
    'animate.enter': 'toast-in',
  },
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Toast<ConfigPayload = unknown>
  extends ToastBase<ConfigPayload>
  implements AfterViewInit
{
  readonly params = {
    easeTime: this.toastPackage.config.easeTime,
    easing: this.toastPackage.config.easing,
  };
  private elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  ngAfterViewInit(): void {
    const el = this.elementRef.nativeElement;
    el.classList.add('toast-in');

    // Only register touch listeners on touch-capable devices
    if (
      typeof window !== 'undefined' &&
      ('ontouchstart' in window ||
        (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0))
    ) {
      // Must be non-passive to call preventDefault() and block browser swipe-back
      el.addEventListener(
        'touchmove',
        (e: TouchEvent) => {
          if (Math.abs(this._swipeDeltaX) > 10) e.preventDefault();
        },
        { passive: false },
      );
    }
  }

  override remove(reason: ToastDismissReason = 'manual'): void {
    if (this.state() === 'removed') return;

    this.toastPackage.toastRef.setDismissReason(reason);
    clearTimeout(this.timeout);
    const el = this.elementRef.nativeElement;
    el.classList.remove('toast-in');
    // Keep element visible during exit animation - state stays 'active' until animation ends
    el.style.display = 'block';
    el.classList.add('toast-out');
    this.timeout = this.timeoutsService.setTimeout(() => {
      this.state.set('removed');
      this.toastrService.remove(this.toastPackage.toastId);
    }, +this.params.easeTime);
  }

  protected override applySwipeTranslate(delta: number): void {
    const el = this.elementRef.nativeElement;
    el.style.transition = 'none';
    el.style.transform = `translateX(${delta}px)`;
    el.style.opacity = `${Math.max(0, 1 - Math.abs(delta) / 200)}`;
  }

  protected override resetSwipeTranslate(): void {
    const el = this.elementRef.nativeElement;
    el.style.transition = 'transform 200ms ease, opacity 200ms ease';
    el.style.transform = '';
    el.style.opacity = '';
  }

  protected override swipeRemove(delta: number): void {
    if (this.state() === 'removed') return;

    this.toastPackage.toastRef.setDismissReason('swipe');
    clearTimeout(this.timeout);
    this.state.set('removed');
    const el = this.elementRef.nativeElement;
    el.style.setProperty('--swipe-direction', delta > 0 ? '120%' : '-120%');
    el.classList.add('toast-swipe-out');
    this.timeout = this.timeoutsService.setTimeout(
      () => this.toastrService.remove(this.toastPackage.toastId),
      +this.params.easeTime,
    );
  }
}

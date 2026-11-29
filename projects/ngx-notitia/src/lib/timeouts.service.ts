import { inject, Injectable, NgZone } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TimeoutsService {
  protected ngZone? = inject(NgZone);

  public setInterval(func: () => unknown, timeout: number): number {
    if (this.ngZone) {
      return this.ngZone.runOutsideAngular(
        () =>
          globalThis.setInterval(() => this.runInsideAngular(func), timeout) as unknown as number,
      );
    } else {
      return globalThis.setInterval(() => func(), timeout) as unknown as number;
    }
  }

  public setTimeout(func: () => unknown, timeout?: number): number {
    if (this.ngZone) {
      return this.ngZone.runOutsideAngular(
        () =>
          globalThis.setTimeout(() => this.runInsideAngular(func), timeout) as unknown as number,
      );
    } else {
      return globalThis.setTimeout(() => func(), timeout) as unknown as number;
    }
  }

  protected runInsideAngular(func: () => unknown) {
    if (this.ngZone) {
      this.ngZone.run(() => func());
    } else {
      func();
    }
  }
}

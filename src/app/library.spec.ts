import { Component, TemplateRef, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActiveToast,
  NGX_NOTITIA_VERSION,
  Toast,
  ToastRef,
  ToastrModule,
  ToastrService,
  injectToastr,
  provideToastr,
  provideToastrNoAnimation,
} from 'ngx-notitia';

@Component({
  template: `
    <ng-template #iconTpl><b class="my-icon">★</b></ng-template>
    <ng-template #bodyTpl let-payload let-close="close">
      <span class="my-body">Order {{ payload.id }}</span>
      <button class="my-close" (click)="close()">x</button>
    </ng-template>
  `,
})
class TemplatesHost {
  readonly icon = viewChild.required<TemplateRef<never>>('iconTpl');
  readonly body = viewChild.required<TemplateRef<never>>('bodyTpl');
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const instance = (toast: ActiveToast<unknown> | null) => toast!.portal.instance as Toast;
const element = (toast: ActiveToast<unknown> | null) =>
  toast!.portal.location.nativeElement as HTMLElement;

function setup(config: Parameters<typeof ToastrModule.forRoot>[0] = {}) {
  TestBed.configureTestingModule({ imports: [ToastrModule.forRoot({ timeOut: 0, ...config })] });
  return TestBed.inject(ToastrService);
}

describe('ngx-notitia library', () => {
  afterEach(() => {
    document.querySelectorAll('.overlay-container').forEach(el => el.remove());
  });

  it('exposes the version', () => {
    const service = setup();
    expect(NGX_NOTITIA_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect((window as Window & { ngxNotitia?: string })['ngxNotitia']).toBe(NGX_NOTITIA_VERSION);
    expect(service).toBeTruthy();
  });

  describe('sticky toasts (timeOut: 0)', () => {
    it('stay open after hover and leave', async () => {
      const service = setup({ extendedTimeOut: 100 });
      const toast = service.show('sticky', 'title');
      await wait(20);

      instance(toast).stickAround();
      instance(toast).delayedHideToast();
      await wait(300);

      expect(instance(toast).state()).toBe('active');
    });

    it("still hide after hover with disableTimeOut: 'timeOut'", async () => {
      const service = setup({ extendedTimeOut: 100, disableTimeOut: 'timeOut' });
      const toast = service.show('hover me', 'title');
      await wait(20);

      instance(toast).stickAround();
      instance(toast).delayedHideToast();
      await wait(700); // extendedTimeOut + exit animation

      expect(instance(toast).state()).toBe('removed');
    });
  });

  it('applies the easing option', async () => {
    const service = setup();
    const toast = service.show('x', 'y', { easing: 'linear' });
    await wait(20);

    expect(element(toast).style.getPropertyValue('--animation-easing')).toBe('linear');
  });

  it('keeps pane ids unique', async () => {
    const service = setup();
    service.show('a', 'a', { positionClass: 'toast-top-left' });
    service.show('b', 'b', { positionClass: 'toast-bottom-right' });
    await wait(20);

    expect(document.querySelectorAll('.toast-container').length).toBe(2);
    expect(document.querySelectorAll('[id="toast-container"]').length).toBe(1);
  });

  describe('duplicates', () => {
    it('does not count duplicates unless preventDuplicates is on', async () => {
      const service = setup({ countDuplicates: true });
      const first = service.show('same', 'T');
      service.show('same', 'T');
      await wait(20);

      expect(service.toasts.length).toBe(2);
      expect(instance(first).duplicatesCount).toBeUndefined();
    });

    it('returns the existing toast and counts with preventDuplicates', async () => {
      const service = setup({ preventDuplicates: true, countDuplicates: true });
      const first = service.show('same', 'T');
      const second = service.show('same', 'T');
      await wait(20);

      expect(second).toBe(first);
      expect(service.toasts.length).toBe(1);
      expect(instance(first).duplicatesCount).toBe(1);
    });

    it('shows the counter when the toast has no title', async () => {
      const service = setup({ preventDuplicates: true, countDuplicates: true });
      const toast = service.show('no title here');
      service.show('no title here');
      await wait(20);
      instance(toast).options();
      TestBed.tick();

      expect(element(toast).querySelector('.toast-message')!.textContent).toContain('[2]');
    });
  });

  describe('maxOpened queue', () => {
    it('only activates up to maxOpened toasts', async () => {
      const service = setup({ maxOpened: 1 });
      const a = service.show('a', 'a');
      const b = service.show('b', 'b');
      await wait(20);

      expect(instance(a).state()).toBe('active');
      expect(instance(b).state()).toBe('inactive');
    });

    it('activates the next queued toast when an open one is removed', async () => {
      const service = setup({ maxOpened: 1 });
      const a = service.show('a', 'a');
      const b = service.show('b', 'b');
      await wait(20);

      service.remove(a!.toastId);
      await wait(20);

      expect(instance(b).state()).toBe('active');
      expect(service.currentlyActive).toBe(1);
    });

    it('does not free a slot when a queued toast is removed', async () => {
      const service = setup({ maxOpened: 1 });
      const a = service.show('a', 'a');
      const b = service.show('b', 'b');
      service.show('c', 'c');
      await wait(20);

      service.remove(b!.toastId);
      expect(service.currentlyActive).toBe(1);

      const d = service.show('d', 'd');
      await wait(20);

      expect(instance(a).state()).toBe('active');
      expect(instance(d).state()).toBe('inactive');
    });

    it('returns true when a toast was removed', async () => {
      const service = setup();
      const toast = service.show('a', 'a');
      await wait(20);

      expect(service.remove(toast!.toastId)).toBeTrue();
      expect(service.remove(toast!.toastId)).toBeFalse();
    });
  });

  describe('ToastRef', () => {
    it('reports activation through isInactive()', () => {
      const ref = new ToastRef<unknown>({ detach: () => undefined } as never);
      expect(ref.isInactive()).toBeTrue();
      ref.activate();
      expect(ref.isInactive()).toBeFalse();
    });
  });

  describe('html messages', () => {
    it('are sanitized', async () => {
      const service = setup({ enableHtml: true });
      const toast = service.show('<img src=x onerror=alert(1)><b>ok</b><script>1</script>', 'y');
      await wait(20);
      const html = element(toast).querySelector('.toast-message')!.innerHTML;

      expect(html).toContain('<b>ok</b>');
      expect(html).not.toContain('onerror');
      expect(html).not.toContain('<script');
    });
  });

  describe('accessibility', () => {
    it('uses alert for errors and status for success', async () => {
      const service = setup();
      const error = service.error('bad', 'Error');
      const success = service.success('good', 'Success');
      await wait(20);
      TestBed.tick();

      expect(element(error).querySelector('.toast-message')!.getAttribute('role')).toBe('alert');
      expect(element(success).querySelector('.toast-message')!.getAttribute('role')).toBe('status');
    });

    it('does not duplicate text into aria-label', async () => {
      const service = setup();
      const toast = service.info('hello', 'Hi');
      await wait(20);
      TestBed.tick();

      expect(element(toast).querySelector('[aria-label]:not(button)')).toBeNull();
    });
  });

  describe('keyboard and focus (1.3.0)', () => {
    it('pauses the countdown while focus is inside and resumes on blur', async () => {
      const service = setup({ timeOut: 200, extendedTimeOut: 100 });
      const toast = service.show('focus me', 'title');
      await wait(20);

      element(toast).dispatchEvent(new FocusEvent('focusin'));
      await wait(500);
      expect(instance(toast).state()).toBe('active');

      element(toast).dispatchEvent(new FocusEvent('focusout'));
      await wait(700);
      expect(instance(toast).state()).toBe('removed');
    });

    it('does not resume while focus moves within the toast', async () => {
      const service = setup({ timeOut: 200, extendedTimeOut: 100, closeButton: true });
      const toast = service.show('focus me', 'title');
      await wait(20);
      TestBed.tick();

      const button = element(toast).querySelector('button')!;
      element(toast).dispatchEvent(new FocusEvent('focusin'));
      element(toast).dispatchEvent(new FocusEvent('focusout', { relatedTarget: button }));
      await wait(500);

      expect(instance(toast).state()).toBe('active');
    });

    it('dismisses on Escape', async () => {
      const service = setup();
      const toast = service.show('bye', 'title');
      await wait(20);

      element(toast).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await wait(500);

      expect(instance(toast).state()).toBe('removed');
    });

    it('labels the close button, defaulting to Close', async () => {
      const service = setup({ closeButton: true });
      const a = service.show('a', 'a');
      const b = service.show('b', 'b', { closeButtonLabel: 'Schließen' });
      await wait(20);
      TestBed.tick();

      expect(element(a).querySelector('button')!.getAttribute('aria-label')).toBe('Close');
      expect(element(b).querySelector('button')!.getAttribute('aria-label')).toBe('Schließen');
    });
  });

  describe('promise()', () => {
    it('swaps the loading toast for a success toast and passes the value through', async () => {
      const service = setup();
      const value = await service.promise(
        wait(30).then(() => 42),
        {
          loading: 'Saving',
          success: v => `Saved ${v}`,
          error: 'Failed',
        },
      );
      await wait(20);

      expect(value).toBe(42);
      const messages = service.toasts.map(t => t.message);
      expect(messages).toContain('Saved 42');
    });

    it('shows an error toast and rethrows', async () => {
      const service = setup();
      const failure = new Error('nope');
      let caught: unknown;
      try {
        await service.promise(Promise.reject(failure), {
          loading: 'Saving',
          success: 'Saved',
          error: e => `Failed: ${(e as Error).message}`,
        });
      } catch (e) {
        caught = e;
      }
      await wait(20);

      expect(caught).toBe(failure);
      expect(service.toasts.map(t => t.message)).toContain('Failed: nope');
    });
  });

  describe('icon and avatar', () => {
    it('renders an image for URLs, text for emoji and an avatar that replaces the icon', async () => {
      const service = setup();
      const url = service.show('a', 'a', { icon: 'https://example.com/i.svg' });
      const emoji = service.show('b', 'b', { icon: '🚀' });
      const avatar = service.show('c', 'c', { avatar: '/me.png', icon: '🚀' });
      const plain = service.show('d', 'd');
      await wait(20);
      TestBed.tick();

      expect(element(url).querySelector('img.toast-icon')!.getAttribute('src')).toContain('i.svg');
      expect(element(url).classList).toContain('toast-has-icon');
      expect(element(emoji).querySelector('.toast-icon-text')!.textContent).toContain('🚀');
      expect(element(avatar).querySelector('img.toast-avatar')).toBeTruthy();
      expect(element(avatar).querySelector('.toast-icon')).toBeNull();
      expect(element(avatar).classList).toContain('toast-has-avatar');
      expect(element(plain).querySelector('.toast-icon, .toast-avatar')).toBeNull();
    });
  });

  describe('templates', () => {
    for (const [name, providers] of [
      ['animated Toast', [provideToastr({ timeOut: 0, easeTime: 10 })]],
      ['ToastNoAnimation', [provideToastrNoAnimation({ timeOut: 0 })]],
    ] as const) {
      it(`${name} renders icon and template content`, async () => {
        TestBed.configureTestingModule({ imports: [TemplatesHost], providers: [...providers] });
        const service = TestBed.inject(ToastrService);
        const host = TestBed.createComponent(TemplatesHost).componentInstance;
        const toast = service.show('', 'Order', {
          icon: host.icon(),
          template: host.body(),
          payload: { id: 42 },
        });
        await wait(20);
        TestBed.tick();

        const el = element(toast);
        expect(el.querySelector('.toast-icon .my-icon')).toBeTruthy();
        expect(el.querySelector('.my-body')!.textContent).toBe('Order 42');
        el.querySelector<HTMLButtonElement>('.my-close')!.click();
        await wait(60);
        expect(service.toasts.length).toBe(0);
      });
    }
  });

  describe('action button', () => {
    it('runs onClick, fires onAction and dismisses by default', async () => {
      const service = setup();
      let clicked = 0;
      const toast = service.show('Deleted', 'Item', {
        easeTime: 10,
        action: { label: 'Undo', onClick: () => clicked++ },
      });
      let actions = 0;
      let reason: string | undefined;
      toast!.onAction.subscribe(() => actions++);
      toast!.onDismissed.subscribe(r => (reason = r));
      await wait(20);
      TestBed.tick();

      const button = element(toast).querySelector<HTMLButtonElement>('.toast-action-button')!;
      expect(button.textContent!.trim()).toBe('Undo');
      button.click();
      await wait(60);

      expect(clicked).toBe(1);
      expect(actions).toBe(1);
      expect(reason).toBe('action');
      expect(service.toasts.length).toBe(0);
    });

    it('keeps the toast open with dismiss: false', async () => {
      const service = setup();
      const toast = service.show('Retry?', 'Failed', {
        easeTime: 10,
        action: { label: 'Retry', dismiss: false },
      });
      await wait(20);
      TestBed.tick();
      element(toast).querySelector<HTMLButtonElement>('.toast-action-button')!.click();
      await wait(40);

      expect(service.toasts.length).toBe(1);
    });
  });

  describe('update() and loading()', () => {
    it('loading() is sticky and update() morphs it into a success toast', async () => {
      const service = setup({ timeOut: 80, easeTime: 10 });
      const toast = service.loading('Saving', 'Profile');
      await wait(20);
      TestBed.tick();
      expect(element(toast).classList).toContain('toast-loading');

      await wait(150); // longer than timeOut, still open
      expect(service.toasts.length).toBe(1);

      service.update(toast!.toastId, {
        message: 'Saved',
        type: 'success',
        config: { disableTimeOut: false, tapToDismiss: true },
      });
      TestBed.tick();
      expect(element(toast).classList).toContain('toast-success');
      expect(element(toast).classList).not.toContain('toast-loading');
      expect(element(toast).textContent).toContain('Saved');
      expect(service.toasts[0].message).toBe('Saved');

      await wait(200); // the restarted countdown now closes it
      expect(service.toasts.length).toBe(0);
    });

    it('returns null for an unknown toast', () => {
      const service = setup();
      expect(service.update(999, { message: 'x' })).toBeNull();
    });
  });

  describe('dismiss reason', () => {
    const reasonOf = (toast: ActiveToast<unknown> | null) => {
      let reason: string | undefined;
      toast!.onDismissed.subscribe(r => (reason = r));
      return () => reason;
    };

    it('reports timeout, tap, close-button, escape and manual', async () => {
      const service = setup({ easeTime: 10, closeButton: true });
      const timeout = service.show('t', 't', { timeOut: 30 });
      const tap = service.show('p', 'p');
      const close = service.show('c', 'c');
      const escape = service.show('e', 'e');
      const manual = service.show('m', 'm');
      const reasons = [timeout, tap, close, escape, manual].map(reasonOf);
      await wait(20);
      TestBed.tick();

      element(tap).click();
      element(close).querySelector<HTMLButtonElement>('.toast-close-button')!.click();
      element(escape).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      service.clear(manual!.toastId);
      await wait(120);

      expect(reasons.map(r => r())).toEqual(['timeout', 'tap', 'close-button', 'escape', 'manual']);
    });

    it('reports replaced when autoDismiss makes room', async () => {
      const service = setup({ maxOpened: 1, autoDismiss: true, easeTime: 10 });
      const first = service.show('1', '1');
      const reason = reasonOf(first);
      await wait(20);
      service.show('2', '2');
      await wait(60);

      expect(reason()).toBe('replaced');
    });
  });

  describe('pause while the page is hidden', () => {
    afterEach(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    it('stops the countdown while hidden and resumes when visible', async () => {
      const service = setup();
      const hidden = spyOnProperty(document, 'hidden').and.returnValue(false);
      const toast = service.show('hi', 'hi', { timeOut: 200, easeTime: 10 });
      await wait(40);

      hidden.and.returnValue(true);
      document.dispatchEvent(new Event('visibilitychange'));
      await wait(300); // would have expired
      expect(service.toasts.length).toBe(1);
      expect(instance(toast).state()).toBe('active');

      hidden.and.returnValue(false);
      document.dispatchEvent(new Event('visibilitychange'));
      await wait(300);
      expect(service.toasts.length).toBe(0);
    });

    it('can be turned off with pauseOnPageHidden: false', async () => {
      const service = setup();
      const hidden = spyOnProperty(document, 'hidden').and.returnValue(false);
      service.show('hi', 'hi', { timeOut: 80, easeTime: 10, pauseOnPageHidden: false });
      await wait(20);
      hidden.and.returnValue(true);
      document.dispatchEvent(new Event('visibilitychange'));
      await wait(200);

      expect(service.toasts.length).toBe(0);
    });
  });

  describe('signals and injectToastr', () => {
    it('exposes the open toasts as signals', async () => {
      const service = setup();
      expect(service.hasToasts()).toBeFalse();
      const a = service.show('a', 'a');
      service.show('b', 'b');
      await wait(20);

      expect(service.toastList().length).toBe(2);
      expect(service.activeCount()).toBe(2);
      expect(service.hasToasts()).toBeTrue();
      service.remove(a!.toastId);
      expect(service.toastList().map(t => t.message)).toEqual(['b']);
      expect(service.activeCount()).toBe(1);
    });

    it('injectToastr returns the service', () => {
      const service = setup();
      expect(TestBed.runInInjectionContext(() => injectToastr())).toBe(service);
    });
  });

  it('provideToastrNoAnimation renders the base toast component', async () => {
    TestBed.configureTestingModule({ providers: [provideToastrNoAnimation({ timeOut: 0 })] });
    const service = TestBed.inject(ToastrService);
    const toast = service.show('plain', 'plain');
    await wait(20);

    expect(toast!.portal.instance instanceof Toast).toBeFalse();
    expect(instance(toast).state()).toBe('active');
  });
});

import { TestBed } from '@angular/core/testing';
import {
  ActiveToast,
  NGX_NOTITIA_VERSION,
  Toast,
  ToastRef,
  ToastrModule,
  ToastrService,
} from 'ngx-notitia';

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
});

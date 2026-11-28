import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MainComponent } from './main.component';

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

describe('MainComponent mobile drawer', () => {
  async function setup() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(MainComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const button = root.querySelector<HTMLButtonElement>('#menu-button')!;

    button.click();
    fixture.detectChanges();
    await wait(30);
    fixture.detectChanges();
    return { fixture, root, button };
  }

  afterEach(() => document.querySelectorAll('app-main').forEach(el => el.remove()));

  it('exposes aria state and a labelled dialog', async () => {
    const { root, button } = await setup();
    const drawer = root.querySelector('#mobile-drawer')!;

    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-controls')).toBe('mobile-drawer');
    expect(drawer.getAttribute('role')).toBe('dialog');
    expect(drawer.getAttribute('aria-modal')).toBe('true');
  });

  it('moves focus into the drawer when opened', async () => {
    const { root } = await setup();

    expect(root.querySelector('#mobile-drawer')!.contains(document.activeElement)).toBeTrue();
  });

  it('closes on Escape and returns focus to the menu button', async () => {
    const { fixture, button } = await setup();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);
  });

  it('keeps Tab focus inside the drawer', async () => {
    const { root } = await setup();
    const focusables = Array.from(
      root.querySelectorAll<HTMLElement>('#mobile-drawer a[href], #mobile-drawer button'),
    );
    focusables[focusables.length - 1].focus();

    const event = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
    document.dispatchEvent(event);

    expect(event.defaultPrevented).toBeTrue();
    expect(document.activeElement).toBe(focusables[0]);
  });
});

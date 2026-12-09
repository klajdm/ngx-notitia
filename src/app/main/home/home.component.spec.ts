import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ToastrService, provideToastr } from 'ngx-notitia';
import { HomeComponent } from './home.component';

describe('HomeComponent playground', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideToastr()] });
  });

  it('edits its own toastr config, never the app-wide one', () => {
    const appToastr = TestBed.inject(ToastrService);
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const playground = fixture.debugElement.injector.get(ToastrService);

    expect(playground).not.toBe(appToastr);

    playground.toastrConfig.maxOpened = 3;
    playground.toastrConfig.autoDismiss = true;
    playground.toastrConfig.timeOut = 123;

    expect(appToastr.toastrConfig.maxOpened).toBe(0);
    expect(appToastr.toastrConfig.autoDismiss).toBe(false);
    expect(appToastr.toastrConfig.timeOut).toBe(5000);
  });

  it('removes the toasts it opened when the page is left', async () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const playground = fixture.debugElement.injector.get(ToastrService);
    playground.show('hello', 'hi', { timeOut: 0 });
    expect(playground.toasts.length).toBe(1);

    fixture.destroy();

    expect(playground.toasts.length).toBe(0);
  });

  it('opens avatar and promise toasts', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const home = fixture.componentInstance;
    const playground = fixture.debugElement.injector.get(ToastrService);

    home.showAvatar();
    home.runPromise();
    expect(playground.toasts.length).toBe(2);
    expect(playground.toasts[0].message).toContain('?');
    expect(playground.toasts[1].message).toBe('Saving your profile...');
    fixture.destroy();
  });
});

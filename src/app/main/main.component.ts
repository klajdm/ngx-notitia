import { Component, ElementRef, inject, signal } from '@angular/core';
import { HeaderComponent } from '../components/header/header.component';
import { FooterComponent } from '../components/footer/footer.component';
import { RouterModule } from '@angular/router';
import { MobileMenuComponent } from '../components/mobile-menu/mobile-menu.component';

@Component({
  selector: 'app-main',
  imports: [HeaderComponent, MobileMenuComponent, FooterComponent, RouterModule],
  templateUrl: './main.component.html',
  host: { '(document:keydown)': 'onKeydown($event)' },
})
export class MainComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  mobileDrawerOpen = signal(false);
  mobileDrawerVisible = signal(false);

  toggleMobileDrawer(): void {
    if (this.mobileDrawerOpen()) {
      this.closeMobileDrawer();
    } else {
      this.openMobileDrawer();
    }
  }

  openMobileDrawer(): void {
    this.mobileDrawerVisible.set(true);
    setTimeout(() => {
      this.mobileDrawerOpen.set(true);
      this.drawerFocusables()[0]?.focus();
    }, 10);
  }

  closeMobileDrawer(restoreFocus = true): void {
    this.mobileDrawerOpen.set(false);
    setTimeout(() => this.mobileDrawerVisible.set(false), 300);
    if (restoreFocus) {
      this.host.nativeElement.querySelector<HTMLElement>('#menu-button')?.focus();
    }
  }

  /** Escape closes the drawer and Tab stays inside it while it is open. */
  onKeydown(event: KeyboardEvent): void {
    if (!this.mobileDrawerOpen()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeMobileDrawer();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = this.drawerFocusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !items.includes(active as HTMLElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !items.includes(active as HTMLElement))) {
      event.preventDefault();
      first.focus();
    }
  }

  private drawerFocusables(): HTMLElement[] {
    const drawer = this.host.nativeElement.querySelector('#mobile-drawer');
    return Array.from(
      drawer?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [],
    );
  }
}

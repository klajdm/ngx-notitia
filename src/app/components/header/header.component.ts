import {
  Component,
  ChangeDetectorRef,
  inject,
  AfterViewInit,
  input,
  Output,
  EventEmitter,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { LucideMenu, LucideSun, LucideMoon } from '@lucide/angular';

@Component({
  selector: 'app-header',
  imports: [RouterLink, LucideMenu, LucideSun, LucideMoon],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center h-16">
        <!-- Hamburger (mobile only) -->
        <button
          class="lg:hidden p-2 mr-3 focus:outline-none rounded-md text-(--color-nav-link) hover:bg-(--bg-nav-link-hover)"
          id="menu-button"
          aria-label="Open menu"
          aria-controls="mobile-drawer"
          [attr.aria-expanded]="menuOpen()"
          aria-haspopup="dialog"
          (click)="onToggleMobileMenu()"
        >
          <svg lucideMenu class="w-6 h-6"></svg>
        </button>

        <!-- Logo -->
        <div class="flex-1 flex justify-start items-center">
          <a routerLink="/" class="flex items-center">
            <img src="logo.png" alt="ngx-notitia logo" class="h-10 w-10 md:h-12 md:w-12 mr-3" />
            <span class="text-xl md:text-2xl font-bold text-primary">NGX-NOTITIA</span>
          </a>
        </div>

        <!-- Docs, Support, GitHub links + theme toggle (desktop only) -->
        <div class="flex items-center space-x-4">
          <a
            routerLink="/documentation"
            class="nav-link text-sm font-medium hidden lg:flex items-center"
          >
            Documentation
          </a>
          <a
            href="https://github.com/klajdm/ngx-notitia/discussions"
            target="_blank"
            rel="noopener noreferrer"
            class="nav-link  text-sm font-medium hidden lg:flex items-center"
          >
            Support
            <svg class="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
          </a>
          <a
            href="https://github.com/klajdm/ngx-notitia"
            target="_blank"
            rel="noopener noreferrer"
            class="nav-link text-sm font-medium hidden lg:flex items-center"
          >
            GitHub
            <svg class="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
          </a>
          <button
            (click)="themeService.toggle()"
            class="theme-toggle"
            [attr.aria-label]="
              themeService.isDark() ? 'Switch to light mode' : 'Switch to dark mode'
            "
          >
            @if (themeService.isDark()) {
              <svg lucideSun class="w-5 h-5"></svg>
            } @else {
              <svg lucideMoon class="w-5 h-5"></svg>
            }
          </button>
        </div>
      </div>
    </div>
  `,
})
export class HeaderComponent implements AfterViewInit {
  protected themeService = inject(ThemeService);
  private cdr = inject(ChangeDetectorRef);

  // Output event for mobile menu toggle
  /** whether the mobile drawer is open (for aria-expanded) */
  readonly menuOpen = input(false);

  @Output() toggleMobileMenu = new EventEmitter<void>();

  ngAfterViewInit() {
    this.cdr.markForCheck();
  }

  public onToggleMobileMenu(): void {
    this.toggleMobileMenu.emit();
  }
}

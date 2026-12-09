# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.4.1] - 2026-12-09

### Changed

- Package keywords and description now include "angular notitia", "angular toasts" and "toastr for angular" for npm search.

## [1.4.0] - 2026-12-09

### Added

- **`icon`** and **`avatar`** options: an image URL, text/emoji or `TemplateRef` replaces the built-in icon; an avatar renders as a circle.
- **`action`** option: an action button (Undo, Retry) that fires `onAction` and closes the toast unless `dismiss: false`.
- **`template`** option: render a `TemplateRef` in place of the message (context: `$implicit`/`payload`, `close()`, `action()`).
- **`ToastrService.loading()`** and **`ToastrService.update()`**: show a spinner toast and change an open toast's message, title, type or options.
- **`ActiveToast.onDismissed`** emits why a toast closed: `timeout`, `tap`, `close-button`, `escape`, `swipe`, `action`, `replaced` or `manual`.
- **`pauseOnPageHidden`** option (default `true`): the countdown pauses while the browser tab is hidden.
- **`toastList`**, **`activeCount`** and **`hasToasts`** signals on the service, and **`injectToastr()`**.

### Changed

- Demo site redesigned: a new hero with quick toasts for the four types, and Avatar, Image icon and Promise buttons in the playground's custom toasts (portraits from randomuser.me).
- Documentation and package description updated for the new features; "On this page" now highlights the section being read, and table headers on the docs page no longer stack.
- `promise()` now turns the loading toast into the success or error toast with `update()` instead of closing it and opening another. If the loading toast was dismissed meanwhile, a new result toast is shown.
- `ToastPackage` exposes `config`, `message`, `title` and `toastType` as signal-backed properties, so custom toast components re-render when a toast is updated.
- `ToastrService.toasts` is now a read-only view and `currentlyActive` a read-only getter; `toastrConfig` is a `readonly` reference. The internal queue can no longer be reassigned or mutated from outside.

## [1.3.0] - 2026-11-29

### Added

- **`ToastrService.promise()`**: shows a loading toast while a promise is pending, then swaps it for a success or error toast and passes the result (or error) through.
- **`provideToastrNoAnimation()`**: provider function for the no-animation setup.
- **`closeButtonLabel`** option (default `'Close'`) to translate the close button's accessible label.
- **Keyboard accessibility**: the countdown pauses while focus is inside a toast and resumes when it leaves (WCAG 2.2.1); `Escape` dismisses a focused toast.

### Changed

- **License**: the original ngx-toastr copyright notice (Scott Cooper) is now kept alongside the project notice in `LICENSE` and on the site's license page, as the MIT license requires for a fork.
- Supported Angular version is stated consistently everywhere as **Angular 20+** (matching the `>=20.0.0` peer range); development prerequisites (Node 22.22.3+, Angular CLI 22+) match between the README, CONTRIBUTING and the site.
- The library sources are now linted together with the demo site.
- Dependencies updated within range (Angular 22.3, Tailwind 4.3.5, ng-packagr 22.3, angular-eslint 22.8, ...); `npm audit` now reports 0 vulnerabilities.
- Demo site social card: a 1200x630 `og-image.png` served from the site replaces the square logo hotlinked from GitHub, with image size and alt text.
- Demo site SEO: `robots.txt`, `sitemap.xml`, per-route description, canonical URL and social tags, and `noindex` on the 404 page.
- Demo site: "On this page" navigation and copy buttons on code blocks in the docs; contributing page no longer overflows horizontally on phones (code blocks scroll inside their box); accessible mobile menu (`aria-expanded`/`aria-controls`, dialog semantics, focus moves in, Tab is trapped, Escape closes and restores focus); unknown URLs now return a real HTTP 404 on Vercel (`404.html` is generated at build).
- Demo site playground now uses its own `ToastrService` instance, so editing options (including the global-only `maxOpened` / `autoDismiss`) no longer changes the rest of the app, and its toasts are removed when the page is left.
- Demo site: Documentation link in the desktop header, `rel="noopener noreferrer"` on external links, and theme persistence no longer throws when `localStorage` is unavailable.

## [1.2.1] - 2026-11-28

### Fixed

- **Sticky toasts closed after hover**: a toast with `timeOut: 0` started the `extendedTimeOut` countdown after the pointer left it. It now stays until dismissed (`disableTimeOut: 'timeOut'` keeps its hover-then-hide behaviour).
- **`easing` option ignored**: the toast always animated with `ease-in`; the configured value is now used.
- **Duplicate `id="toast-container"`**: only the first pane keeps the id, so the document no longer contains duplicate ids.
- **Duplicate counter without `preventDuplicates`**: `countDuplicates` / `resetTimeoutOnDuplicate` no longer touch an existing toast unless `preventDuplicates` is enabled, and per-toast overrides of these options are respected.
- **Duplicate counter hidden on title-less toasts**: the `[n]` badge now renders next to the message when there is no title.
- **Queue bookkeeping**: removing a queued toast no longer disturbs the `maxOpened` counter, and `ToastRef.isInactive()` now reports activation correctly.
- **`ToastrService.remove()`** returns `true` when a toast was removed (it returned `false` when `maxOpened` was 0).
- **`ToastrComponentlessModule.forRoot()`** is typed and wired to its own module instead of `ToastrModule`.
- **SSR**: timers and touch detection no longer reference `window` / `navigator` unguarded.
- **Version string**: `window.ngxNotitia` now comes from a single exported `NGX_NOTITIA_VERSION` constant.

### Accessibility

- Light-theme accent colors darkened so titles meet WCAG AA contrast (4.5:1).
- Messages use `role="alert"` for error/warning and `role="status"` otherwise; redundant `aria-label` copies of the title/message were removed.
- Animations are shortened to near-instant under `prefers-reduced-motion: reduce`.

### Changed

- The package no longer ships the unused `toast.component.scss`.
- README: fixed broken links; `enableHtml` and `onActivateTick` descriptions now match the implementation.
- Added `.gitattributes` (LF) and library-level tests.

## [1.2.0] - 2026-09-15

### Added

- **Angular 22 support**: Upgraded the workspace and library tooling to Angular 22 (`@angular/core`, `@angular/cli`, `@angular/build`, `ng-packagr`, `angular-eslint`), TypeScript 6, and ESLint 10.

### Changed

- **Peer dependency floor raised to Angular 20**: `@angular/common` and `@angular/core` are now `>=20.0.0` (previously `>=17.0.0`). `linkedSignal()`, used internally by the library, is only stable as of Angular 20.0.
- CI workflows now run on Node.js 22 (Angular 22 requires Node `^22.22.3 || ^24.15.0 || >=26.0.0`).
- Updated the Wappalyzer fingerprint (`window.ngxNotitia`) to `1.2.0`.

## [1.1.1] - 2026-05-28

### Added

- **Wappalyzer fingerprint**: Sets `window.ngxNotitia` to the library version on initialization, enabling detection by Wappalyzer and similar technology scanners.

## [1.1.0] - 2026-05-23

### Added

- **`blur`** option (`number`, default `8`): controls the backdrop-filter blur intensity in px, per toast or globally. Set to `0` for clear glass, increase for a more frosted effect.
- **`backgroundOpacity`** option (`number`, default `1`): controls the glass background color opacity per toast or globally. At `0` the background is fully transparent; at `1` it uses the full themed color. Text, icons, and the close button remain fully opaque at all values.

These two options give developers complete control over the glassmorphism aesthetic - a differentiating feature not available in the original `ngx-toastr`.

```typescript
// Clear glass with no blur
this.toastr.success('Saved!', 'Success', { blur: 0, backgroundOpacity: 0 });

// Heavy frosted glass
this.toastr.info('Loading…', '', { blur: 20, backgroundOpacity: 1 });
```

## [1.0.3] - 2026-05-21

### Fixed

- **Exit animation missing**: `state` was set to `'removed'` immediately on dismiss, causing `display: none` to be applied before the exit animation could play. The state update is now deferred until after the animation completes, and `toast-in` is removed before `toast-out` is applied to prevent class conflicts.

## [1.0.2] - 2026-05-21

### Fixed

- **`colorScheme` override ignored when page uses dark theme**: `colorScheme: 'light'` had no effect on apps with `[data-theme="dark"]`, a `.dark` class, or a dark system `prefers-color-scheme`. The dark theme CSS selectors now include `:not([data-color-scheme])` so explicit per-toast color scheme always wins.
- **Enter animation missing**: The `toast-in` CSS class was never applied on activation due to an invalid `animate.enter` host binding. The class is now added in `ngAfterViewInit`, restoring the scale-in enter animation.
- **Non-passive touch event warning on desktop**: `touchmove` listener with `{ passive: false }` was registered unconditionally, causing browser console violations on non-touch devices. It is now only registered when the device supports touch (`'ontouchstart' in window || navigator.maxTouchPoints > 0`).

## [1.0.1] - 2026-05-21

### Fixed

- **Peer dependency range too narrow**: `@angular/common` and `@angular/core` were pinned to `^21.0.0`, preventing installation on Angular 17-20 projects. Widened to `>=17.0.0` (the true minimum based on `@if`/`@let` template syntax and `linkedSignal()` usage).
- **`rxjs` peer dependency too narrow**: Changed from `^7.8.2` to `^7.0.0` to accept any rxjs 7.x release.

## [1.0.0] - 2025-05-01

### Added

- **ToastrService**: `success()`, `error()`, `info()`, `warning()`, and `show()` methods for triggering toast notifications
- **ToastrService**: `clear(toastId?)` to gracefully remove all or a specific toast
- **ToastrService**: `remove(toastId)` to immediately destroy a specific toast
- **Toast component**: Animated toast with configurable CSS easing and duration
- **ToastNoAnimation component**: Base toast variant with no enter/exit animations for performance-sensitive use cases
- **ToastContainerDirective**: Place toasts inside any element in your app with `[toastContainer]`
- **provideToastr()**: Standalone provider function for Angular's `bootstrapApplication` setup
- **ToastrModule.forRoot()**: NgModule-based setup with optional global config
- **Progress bar**: Visual timeout indicator with `increasing` or `decreasing` animation modes
- **Duplicate prevention**: `preventDuplicates`, `countDuplicates`, `resetTimeoutOnDuplicate`, and `includeTitleDuplicates` global options
- **Toast queue**: `maxOpened` and `autoDismiss` options for managing concurrent toasts
- **Swipe-to-dismiss**: Touch gesture support (80 px threshold) for mobile devices
- **`showBorder`** option (`boolean`, default `true`): Toggle the toast border per-toast or globally
- **`colorScheme`** option (`'auto' | 'light' | 'dark'`, default `'auto'`): Force a color scheme per-toast or globally, independent of the page theme
- **`payload`** option (generic `ConfigPayload`): Pass arbitrary data to custom toast components
- **`disableTimeOut`** option: Accepts `true`, `'timeOut'`, or `'extendedTimeOut'` to selectively disable timeout behavior
- **`onActivateTick`** option: Triggers `ChangeDetectorRef.detectChanges()` on activation for toasts opened outside Angular's zone
- **Observable events** on `ActiveToast`: `onShown`, `onHidden`, `onTap`, `onAction`
- **Custom toast components**: Extend `Toast` or `ToastNoAnimation` to create fully custom toast UI
- **Angular 17+ support**: Built with standalone components, Angular signals, and zone-aware `TimeoutsService`
- **Dark mode support**: Auto-detects system/page color scheme via `colorScheme: 'auto'`
- **Accessible markup**: ARIA roles and labels on toast containers and messages
- **Portal system**: Decoupled `Overlay` / `OverlayRef` / `ComponentPortal` for component attachment without `ViewContainerRef`

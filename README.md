<div align="center">
  <img src="https://raw.githubusercontent.com/klajdm/ngx-notitia/main/public/logo.png" width="120" height="120" alt="Angular Notitia">
  <br>
  <h1>Angular Notitia</h1>
  <p><strong>Modern toast notifications for Angular</strong></p>
  <p>Glass theme, avatars and icons, action buttons, loading and promise toasts, signals, dark mode and swipe to dismiss.</p>

  <p>
    <a href="https://www.npmjs.com/package/ngx-notitia"><img src="https://img.shields.io/npm/v/ngx-notitia.svg?style=flat-square" alt="npm version"></a>
    <a href="https://www.npmjs.com/package/ngx-notitia"><img src="https://img.shields.io/npm/dm/ngx-notitia.svg?style=flat-square" alt="npm downloads"></a>
    <a href="https://angular.io"><img src="https://img.shields.io/badge/Angular-20%2B-green.svg" alt="Angular 20+"></a>
    <a href="https://github.com/klajdm/ngx-notitia/stargazers"><img src="https://img.shields.io/github/stars/klajdm/ngx-notitia?style=flat-square" alt="GitHub stars"></a>
  </p>
</div>

> **Note:** This repository is a fork of [ngx-toastr](https://github.com/scttcper/ngx-toastr). It builds upon the original project to provide additional features, fixes, and modernizations for Angular 20+.

---

<a href="https://ngx-notitia.vercel.app"><strong>Demo Website</strong></a>

## Features

**Toasts**
- Four types (success, error, info, warning) plus `loading()` and your own custom types
- **Avatars and icons**: an image URL, emoji or `TemplateRef`
- **Action buttons** (Undo, Retry) and `template` content for fully custom bodies
- **`loading()` + `update()`** to change an open toast, and **`promise()`** to follow a promise
- **Dismiss reasons** (`timeout`, `tap`, `swipe`, `escape`, `action`, ...) on `onDismissed`
- Progress bar, duplicate prevention, `maxOpened` queue and `autoDismiss`

**Design and behavior**
- **Full glassmorphism control**: configure backdrop `blur` and `backgroundOpacity`
- Dark / light / auto color scheme, per toast or global
- Swipe-to-dismiss on touch devices, countdown pauses on hover, focus and while the tab is hidden
- Accessible: ARIA roles, keyboard support, `prefers-reduced-motion`

**Angular**
- Standalone providers (`provideToastr`) and NgModule support, SSR safe
- Signals: `toastList`, `activeCount`, `hasToasts`, and `injectToastr()`
- Toast component injection without `ViewContainerRef`, no `*ngFor`, no `@angular/animations`
- Component inheritance for custom toasts, and output to an optional target directive

## Dependencies

| ngx-notitia | Angular     |
| ----------- | ----------- |
| 1.x         | 20.x+       |

## Install

```bash
npm install ngx-notitia --save
```

## Setup

**step 1:** add css

- copy [toast css](https://github.com/klajdm/ngx-notitia/blob/main/projects/ngx-notitia/src/lib/toastr.css) to your project.
- If you are using sass you can import the css.

```scss
@import 'ngx-notitia/toastr';
```

- If you are using angular-cli you can add it to your angular.json

```ts
"styles": [
  "styles.scss",
  "node_modules/ngx-notitia/toastr.css"
]
```

**step 2:** add `ToastrModule` to app `NgModule`, or `provideToastr` to providers.

- Module based

```typescript
import { ToastrModule } from 'ngx-notitia';

@NgModule({
  imports: [
    ToastrModule.forRoot(), // ToastrModule added
  ],
  bootstrap: [App],
  declarations: [App],
})
class MainModule {}
```

- Standalone

```typescript
import { AppComponent } from './src/app.component';
import { provideToastr } from 'ngx-notitia';

bootstrapApplication(AppComponent, {
  providers: [
    provideToastr(), // Toastr providers
  ]
});
```

## Use

```typescript
import { ToastrService } from 'ngx-notitia';
import { inject } from '@angular/core';

@Component({...})
export class YourComponent {
  toastr = inject(ToastrService);

  showSuccess() {
    this.toastr.success('Hello world!', 'Toastr fun!');
  }
}
```

## Options

There are **individual options** and **global options**.

### Individual Options

Passed to `ToastrService.success/error/warning/info/show()`

| Option            | Type                                            | Default           | Description                                                                                                                                   |
| ----------------- | ----------------------------------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| toastComponent    | Component                                       | Toast             | Angular component that will be used                                                                                                           |
| closeButton       | boolean                                         | false             | Show close button                                                                                                                             |
| closeButtonLabel  | string                                          | 'Close'           | Accessible label (`aria-label`) of the close button, use it to translate |
| timeOut           | number                                          | 5000              | Time to live in milliseconds                                                                                                                  |
| extendedTimeOut   | number                                          | 1000              | Time to close after a user hovers over toast                                                                                                  |
| disableTimeOut    | `boolean \| 'timeOut' \| 'extendedTimeOut'`     | false             | Disable both timeOut and extendedTimeOut when set to `true`. Allows specifying which timeOut to disable: `timeOut` or `extendedTimeOut`       |
| easing            | string                                          | 'ease-in'         | Toast component easing                                                                                                                        |
| easeTime          | string \| number                                | 300               | Time spent easing                                                                                                                             |
| enableHtml        | boolean                                         | false             | Allow html in message                                                                                                                         |
| newestOnTop       | boolean                                         | true              | New toast placement                                                                                                                           |
| progressBar       | boolean                                         | false             | Show progress bar                                                                                                                             |
| progressAnimation | `'decreasing' \| 'increasing'`                  | 'decreasing'      | Changes the animation of the progress bar                                                                                                     |
| toastClass        | string                                          | 'ngx-notitia'     | CSS class(es) for toast                                                                                                                       |
| positionClass     | string                                          | 'toast-top-right' | CSS class(es) for toast container                                                                                                             |
| titleClass        | string                                          | 'toast-title'     | CSS class(es) for inside toast on title                                                                                                       |
| messageClass      | string                                          | 'toast-message'   | CSS class(es) for inside toast on message                                                                                                     |
| tapToDismiss      | boolean                                         | true              | Close on click                                                                                                                                |
| showBorder        | boolean                                         | true              | Show or hide the toast border                                                                                                                 |
| colorScheme       | `'auto' \| 'light' \| 'dark'`                   | 'auto'            | Force a color scheme. `'auto'` follows the page theme, `'light'` or `'dark'` override it                                                     |
| blur              | number                                          | 8                 | Backdrop blur in px. 0 = clear glass, higher values increase the frosted effect                                                               |
| backgroundOpacity | number                                          | 1                 | Glass background opacity from 0 (fully transparent) to 1 (fully frosted). Text and icons remain fully opaque.                                |
| icon              | string \| TemplateRef                           | undefined         | Replaces the built-in icon. An image URL renders an `<img>`, other text (an emoji) renders as text, a `TemplateRef` renders your markup       |
| avatar            | string                                          | undefined         | Image URL shown as a round avatar on the left. Takes precedence over `icon`                                                                   |
| action            | `{ label, onClick?, dismiss? }`                 | undefined         | Action button under the message. Fires `onAction` too and closes the toast unless `dismiss` is `false`                                        |
| template          | TemplateRef                                     | undefined         | Rendered in place of the message. Context: `$implicit` / `payload`, `close()`, `action(value?)`                                               |
| pauseOnPageHidden | boolean                                         | true              | Pause the countdown while the browser tab is hidden and resume it when it is visible again                                                    |
| payload           | unknown                                         | undefined         | Custom data passed through to a custom toast component                                                                                        |
| onActivateTick    | boolean                                         | false             | Runs toast creation inside `NgZone.run()` so change detection fires. Helps show toast from asynchronous events outside of Angular's change detection    |

#### Setting Individual Options

`success`, `error`, `info`, `warning` take `(message, title, ToastConfig)` - pass an options object to replace any default option.

```typescript
this.toastrService.error('everything is broken', 'Major Error', {
  timeOut: 3000,
});
```

### Global Options

All [individual options](#individual-options) can be overridden in the global options to affect all toasts. In addition, global options include:

| Option                  | Type                       | Default                            | Description                                                                                                   |
| ----------------------- | -------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| maxOpened               | number                     | 0                                  | Max toasts opened. Toasts will be queued. 0 is unlimited                                                      |
| autoDismiss             | boolean                    | false                              | Dismiss current toast when max is reached                                                                     |
| iconClasses             | object                     | [see below](#iconclasses-defaults) | Classes used on toastr service methods                                                                        |
| preventDuplicates       | boolean                    | false                              | Block duplicate messages                                                                                      |
| countDuplicates         | boolean                    | false                              | Displays a duplicates counter (preventDuplicates must be true). Toast must have a title and duplicate message |
| resetTimeoutOnDuplicate | boolean                    | false                              | Reset toast timeout on duplicate (preventDuplicates must be true)                                             |
| includeTitleDuplicates  | boolean                    | false                              | Include the title of a toast when checking for duplicates (by default only message is compared)               |

##### iconClasses defaults

```typescript
iconClasses = {
  error: 'toast-error',
  info: 'toast-info',
  success: 'toast-success',
  warning: 'toast-warning',
  loading: 'toast-loading',
};
```

#### Setting Global Options

Pass values to `ToastrModule.forRoot()` or `provideToastr()` to set global options.

- Module based

```typescript
imports: [
  ToastrModule.forRoot({
    timeOut: 10000,
    positionClass: 'toast-bottom-right',
    preventDuplicates: true,
  }),
],
```

- Standalone

```typescript
import { AppComponent } from './src/app.component';
import { provideToastr } from 'ngx-notitia';

bootstrapApplication(AppComponent, {
  providers: [
    provideToastr({
      timeOut: 10000,
      positionClass: 'toast-bottom-right',
      preventDuplicates: true,
    }),
  ]
});
```

### Toastr Service methods return:

```typescript
export interface ActiveToast {
  /** Your Toast ID. Use this to close it individually */
  toastId: number;
  /** the title of your toast. Stored to prevent duplicates if includeTitleDuplicates set */
  title: string;
  /** the message of your toast. Stored to prevent duplicates */
  message: string;
  /** a reference to the component see portal.ts */
  portal: ComponentRef<any>;
  /** a reference to your toast */
  toastRef: ToastRef<any>;
  /** triggered when toast is active */
  onShown: Observable<any>;
  /** triggered when toast is destroyed */
  onHidden: Observable<any>;
  /** triggered when toast is destroyed, with the reason it was dismissed */
  onDismissed: Observable<ToastDismissReason>;
  /** triggered on toast click */
  onTap: Observable<any>;
  /** available for your use in custom toast */
  onAction: Observable<any>;
}
```

### Put toasts in your own container

Put toasts in a specific div inside your application. This should probably be somewhere that doesn't get deleted. Add `ToastContainerDirective` to the NgModule where you need the directive available. Make sure that your container has an `aria-live="polite"` attribute so that any time a toast is injected into the container it is announced by screen readers.

```typescript
import { NgModule } from '@angular/core';
import { ToastrModule, ToastContainerDirective } from 'ngx-notitia';
import { AppComponent } from './app.component';

@NgModule({
  declarations: [AppComponent],
  imports: [
    ToastrModule.forRoot({ positionClass: 'inline' }),
    ToastContainerDirective,
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
```

Add a div with `toastContainer` directive on it.

```typescript
import { Component, OnInit, viewChild, inject } from '@angular/core';
import { ToastContainerDirective, ToastrService } from 'ngx-notitia';

@Component({
  selector: 'app-root',
  template: `
    <h1><a (click)="onClick()">Click</a></h1>
    <div aria-live="polite" toastContainer></div>
  `,
})
export class AppComponent implements OnInit {
  toastContainer = viewChild(ToastContainerDirective, { static: true });
  toastrService = inject(ToastrService);

  ngOnInit() {
    this.toastrService.overlayContainer = this.toastContainer;
  }
  onClick() {
    this.toastrService.success('in div');
  }
}
```

## Functions

##### Promise

Show a loading toast while a promise is pending, then turn it into a success or error toast (it is `update()`d in place). The original result (or error) is passed through.

```ts
const saved = await toastrService.promise(this.api.save(form), {
  title: 'Profile',
  loading: 'Saving…',
  success: user => `Saved ${user.name}`,
  error: err => `Could not save: ${(err as Error).message}`,
});
```

##### Loading and update

`loading()` shows a spinner toast that stays until you change or clear it. `update()` changes an open toast and restarts its countdown; it returns `null` if the toast is already gone.

```ts
const toast = toastrService.loading('Uploading…', 'Upload');

upload().then(() =>
  toastrService.update(toast!.toastId, {
    message: 'File uploaded',
    type: 'success', // 'success' | 'error' | 'info' | 'warning' | 'loading' | a CSS class
    config: { disableTimeOut: false, timeOut: 4000, tapToDismiss: true },
  }),
);
```

##### Icons, avatars and actions

```ts
toastrService.show('Your deploy is live.', 'Launched', { icon: '🚀' });
toastrService.show('Are you free for a call?', 'Anna', { avatar: '/img/anna.png' });
toastrService.info('Conversation archived.', 'Archived', {
  action: { label: 'Undo', onClick: () => this.restore() },
});
```

`icon` also takes a `TemplateRef`, and `template` replaces the message with your own markup:

```html
<ng-template #order let-payload let-close="close">
  Order #{{ payload.id }} <button (click)="close()">Hide</button>
</ng-template>
```

```ts
toastrService.show('', 'Order', { template: this.order(), payload: { id: 42 } });
```

##### Dismiss reason

```ts
toastrService.info('Hello')!.onDismissed.subscribe(reason => console.log(reason));
// 'timeout' | 'tap' | 'close-button' | 'escape' | 'swipe' | 'action' | 'replaced' | 'manual'
```

`'replaced'` means `autoDismiss` closed it to make room, `'manual'` means `clear()` or `remove()`.

##### Signals and `injectToastr()`

```ts
const toastr = injectToastr(); // same as inject(ToastrService)

toastr.toastList(); // readonly ActiveToast[] open or queued
toastr.activeCount(); // number currently open
toastr.hasToasts(); // boolean
```

The service state is read-only from the outside: `toasts` is a `readonly` array and `currentlyActive` a getter. Use `clear()`, `remove()` and `update()` to change toasts.

##### Clear toasts on navigation

```ts
inject(Router)
  .events.pipe(filter(e => e instanceof NavigationStart))
  .subscribe(() => toastr.clear());
```

##### Clear

Remove all or a single toast by optional id

```ts
toastrService.clear(toastId?: number);
```

##### Remove

Remove and destroy a single toast by id

```ts
toastrService.remove(toastId: number);
```

## Accessibility

- Success and info toasts are announced politely (`role="status"`); errors and warnings use `role="alert"`.
- The countdown pauses while the pointer **or keyboard focus** is on a toast, and resumes when it leaves.
- `Escape` dismisses a toast that has focus; give toasts a `closeButton` so they can be reached with the keyboard.
- Animations are near-instant under `prefers-reduced-motion: reduce`.
- The countdown also pauses while the browser tab is hidden (`pauseOnPageHidden`), so toasts are not missed.
- Action buttons are real `<button>` elements, reachable with the keyboard. Icons and avatars are decorative (`alt=""`), so put the meaning in the title or message.
- Translate the close button with `closeButtonLabel`.

## Setup Without Animations

If you do not want animations, override the default toast component in the global config to use `ToastNoAnimation`.

```typescript
import { provideToastr, ToastNoAnimation } from 'ngx-notitia';

bootstrapApplication(AppComponent, {
  providers: [
    provideToastr({
      toastComponent: ToastNoAnimation,
    }),
  ]
});
```

Or use the dedicated provider:

```typescript
import { provideToastrNoAnimation } from 'ngx-notitia';

bootstrapApplication(AppComponent, {
  providers: [provideToastrNoAnimation({ timeOut: 3000 })],
});
```

Or with `ToastrModule`:

```typescript
import { ToastrModule, ToastNoAnimation } from 'ngx-notitia';

@NgModule({
  imports: [
    ToastrModule.forRoot({
      toastComponent: ToastNoAnimation,
    }),
  ],
})
class AppModule {}
```

## Using A Custom Toast

Create your toast component extending `Toast` (or `ToastNoAnimation`) - see the demo's pink toast for an example:
https://github.com/klajdm/ngx-notitia/blob/main/src/app/components/pink-toast/pink-toast.component.ts

Toast components are standalone. Register yours with `toastComponent`:

```typescript
import { provideToastr } from 'ngx-notitia';

bootstrapApplication(AppComponent, {
  providers: [provideToastr({ toastComponent: YourToastComponent })],
});
```

With NgModules use `ToastrModule.forRoot({ toastComponent: YourToastComponent })` and import `YourToastComponent` (do not declare it).

Inside the component, `this.toastPackage` holds the toast. `config`, `message`, `title` and `toastType` are signal-backed, so the template updates when the toast is changed with `ToastrService.update()`. Pass your own data with the `payload` option and read it from `toastPackage.config.payload`.

You can also keep the default toast and use `icon`, `avatar`, `action` or `template` instead of writing a component.

## Styling

Import `ngx-notitia/toastr` (see [Setup](#setup)). Useful hooks:

| Selector / variable                       | Purpose                                                                  |
| ----------------------------------------- | ------------------------------------------------------------------------ |
| `.toast-container`                        | The pane that holds toasts, one per `positionClass`                      |
| `.ngx-notitia` (`toastClass`)             | A toast. Add classes with `toastClass: 'mine ngx-notitia'`               |
| `.toast-success`, `.toast-error`, `.toast-info`, `.toast-warning` | Type classes (see `iconClasses`)                         |
| `.toast-loading`                          | Toast from `loading()`; draws the spinner                                |
| `.toast-has-icon`, `.toast-has-avatar`    | Set when `icon` / `avatar` replace the built-in icon                     |
| `.toast-icon`, `.toast-avatar`            | The custom icon and the avatar element                                   |
| `.toast-actions`, `.toast-action-button`  | The action button area and button                                        |
| `--nt-accent`, `--nt-bg`, `--nt-text`, `--nt-border-color` | Colors of a toast (set per type and theme)               |
| `--nt-width`, `--nt-icon-size`, `--nt-border-radius`       | Size and shape                                           |
| `--nt-blur`, `--nt-bg-opacity`            | Set from the `blur` and `backgroundOpacity` options                      |

## FAQ

1.  ExpressionChangedAfterItHasBeenCheckedError: Expression has changed after it was checked\
    When opening a toast inside an angular lifecycle wrap it in setTimeout

```typescript
ngOnInit() {
    setTimeout(() => this.toastr.success('sup'))
}
```

2.  Change default icons (check, warning sign, etc)\
    Use the `icon` or `avatar` option for a single toast, or overwrite the css background-image of `.toast-success`, `.toast-error`, ... for all of them: https://github.com/klajdm/ngx-notitia/blob/main/projects/ngx-notitia/src/lib/toastr.css.
3.  How do I use this in an ErrorHandler?\
    See: https://github.com/scttcper/ngx-toastr/issues/179.
4.  How can I translate messages?\
    See: https://github.com/scttcper/ngx-toastr/issues/201.
5.  How to handle toastr click/tap action?
    ```ts
    showToaster() {
      this.toastr.success('Hello world!', 'Toastr fun!')
        .onTap
        .pipe(take(1))
        .subscribe(() => this.toasterClickedHandler());
    }

    toasterClickedHandler() {
      console.log('Toastr clicked');
    }
    ```
6. How to customize styling without overriding defaults?\
    Add multiple CSS classes separated by a space:
    ```ts
    toastClass: 'yourclass ngx-notitia'
    ```
    See: https://github.com/scttcper/ngx-toastr/issues/594.


## Credits

Portraits used in the demo site come from [randomuser.me](https://randomuser.me/photos).

## Previous Works

[WhatsApp Web Privacy Mode](https://wsp-web-privacy.com/) - Intelligently blur your WhatsApp Web chat list and messages during screen sharing.

[ngx-chronica](https://github.com/klajdm/ngx-chronica) - A Complete Angular Date & Time Component Library

## License

MIT

---

> GitHub [@klajdm](https://github.com/klajdm)

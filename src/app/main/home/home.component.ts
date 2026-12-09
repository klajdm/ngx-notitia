import {
  Component,
  VERSION,
  ChangeDetectionStrategy,
  inject,
  viewChildren,
  type OnDestroy,
} from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { GlobalConfig, ToastrService, ToastContainerDirective } from 'ngx-notitia';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { LucideArrowRight, LucideStar } from '@lucide/angular';
import { ToastManagerService } from '../../services/toast-manager.service';

const types = ['success', 'error', 'info', 'warning'];

/** Portraits from randomuser.me, stored in public/avatars. */
const people = [
  { name: 'Anna Lopez', image: '/avatars/women-44.jpg', message: 'Are you free for a quick call?' },
  { name: 'Marcus Reed', image: '/avatars/men-32.jpg', message: 'Pushed the fix, can you review?' },
  { name: 'Sofia Rossi', image: '/avatars/women-68.jpg', message: 'Sent you the new designs.' },
];

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The playground gets its own service instances, so editing its options (including the
  // global-only maxOpened / autoDismiss) never touches the rest of the app.
  providers: [ToastrService, ToastManagerService],
  imports: [
    FormsModule,
    ToastContainerDirective,
    TitleCasePipe,
    RouterModule,
    LucideStar,
    LucideArrowRight,
  ],
})
export class HomeComponent implements OnDestroy {
  protected toastr = inject(ToastrService);
  protected toastManager = inject(ToastManagerService);

  readonly positions = [
    { label: 'Top Right', value: 'toast-top-right' },
    { label: 'Bottom Right', value: 'toast-bottom-right' },
    { label: 'Bottom Left', value: 'toast-bottom-left' },
    { label: 'Top Left', value: 'toast-top-left' },
    { label: 'Top Full Width', value: 'toast-top-full-width' },
    { label: 'Bottom Full Width', value: 'toast-bottom-full-width' },
    { label: 'Top Center', value: 'toast-top-center' },
    { label: 'Bottom Center', value: 'toast-bottom-center' },
  ];
  readonly people = people;
  readonly quickTypes = types;

  options: GlobalConfig;
  title = '';
  message = '';
  type = types[0];
  version = VERSION;
  enableBootstrap = false;
  inline = false;
  inlinePositionIndex = 0;
  inlineContainers = viewChildren(ToastContainerDirective);

  private personIndex = 0;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    this.options = this.toastr.toastrConfig;
  }

  ngOnDestroy(): void {
    this.timers.forEach(clearTimeout);
    // toasts opened by this page must not outlive the service that owns them
    for (const toast of [...this.toastr.toasts]) {
      this.toastr.remove(toast.toastId);
    }
  }

  fixNumber<K extends keyof GlobalConfig>(field: K): void {
    this.options[field] = Number(this.options[field]) as never;
  }

  setInlineClass(enableInline: boolean) {
    if (enableInline) {
      this.options.positionClass = 'inline';
      this.setInlinePosition(this.inlinePositionIndex);
    } else {
      this.toastr.overlayContainer = undefined;
      this.options.positionClass = 'toast-top-right';
    }
  }

  setInlinePosition(index: number) {
    this.toastr.overlayContainer = this.inlineContainers()[index];
  }

  /** one of the four built-in types */
  quick(type: string) {
    const text: Record<string, [string, string]> = {
      success: ['Your changes were saved.', 'Success'],
      error: ['Something went wrong.', 'Error'],
      info: ['A new version is available.', 'Info'],
      warning: ['Your session expires soon.', 'Warning'],
    };
    const [message, title] = text[type];
    this.toastr[type as 'success'](message, title);
  }

  /** avatar option, cycles through three people */
  showAvatar() {
    const person = this.people[this.personIndex++ % this.people.length];
    this.toastr.show(person.message, person.name, {
      avatar: person.image,
      timeOut: 6000,
      progressBar: true,
      closeButton: true,
    });
  }

  showImageIcon() {
    this.toastr.show('Welcome back to ngx-notitia.', 'Hello', { icon: '/logo.png' });
  }

  /** promise(): a loading toast that becomes a success or an error */
  runPromise() {
    const work = new Promise<void>(resolve => this.later(() => resolve(), 2600));
    this.toastr
      .promise(work, {
        title: 'Profile',
        loading: 'Saving your profile...',
        success: 'Profile saved.',
        error: e => `Could not save: ${(e as Error).message}.`,
      })
      .catch(() => undefined);
  }

  private later(fn: () => void, ms: number) {
    this.timers.push(setTimeout(fn, ms));
  }
}

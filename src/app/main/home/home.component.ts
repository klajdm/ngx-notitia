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
import { LucideStar, LucideArrowRight } from '@lucide/angular';
import { ToastManagerService } from '../../services/toast-manager.service';

const types = ['success', 'error', 'info', 'warning'];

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

  options: GlobalConfig;
  title = '';
  message = '';
  type = types[0];
  version = VERSION;
  enableBootstrap = false;
  inline = false;
  inlinePositionIndex = 0;
  inlineContainers = viewChildren(ToastContainerDirective);

  constructor() {
    this.options = this.toastr.toastrConfig;
  }

  ngOnDestroy(): void {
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
}

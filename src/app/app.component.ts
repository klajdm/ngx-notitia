import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ToastNoAnimationModule } from 'ngx-notitia';
import { SeoService } from './services/seo.service';

@Component({
  selector: 'app-root',
  imports: [RouterModule, ToastNoAnimationModule],
  templateUrl: './app.component.html',
})
export class AppComponent {
  constructor() {
    inject(SeoService).init();
  }
}

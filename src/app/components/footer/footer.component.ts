import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterModule],
  template: `
    <div class="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <!-- Brand -->
        <div class="col-span-1 text-center md:text-left">
          <h3 class="text-lg font-semibold footer-heading mb-2">ngx-notitia</h3>
          <p class="footer-text mb-4">Modern toasts for Angular.</p>
          <div class="flex justify-center md:justify-start space-x-4">
            <a
              href="https://github.com/klajdm/ngx-notitia"
              target="_blank"
              rel="noopener noreferrer"
              class="footer-link"
              aria-label="GitHub"
            >
              <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path
                  d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"
                />
              </svg>
            </a>
            <a
              href="https://www.npmjs.com/package/ngx-notitia"
              target="_blank"
              rel="noopener noreferrer"
              class="footer-link"
              aria-label="npm"
            >
              <svg class="h-6 w-6" fill="currentColor" viewBox="0 0 576 512">
                <path
                  d="M288 288h-32v-64h32v64zm288-128v192H288v32H160v-32H0V160h576zm-416 32H32v128h64v-96h32v96h32V192zm160 0H192v160h64v-32h64V192zm224 0H352v128h64v-96h32v96h32v-96h32v96h32V192z"
                />
              </svg>
            </a>
          </div>
        </div>

        <div class="flex flex-row justify-around md:justify-between text-center md:text-left">
          <!-- Resources -->
          <div>
            <h4 class="text-sm font-semibold footer-heading uppercase tracking-wider mb-4">
              Resources
            </h4>
            <ul class="space-y-2">
              <li>
                <a routerLink="/documentation" class="footer-link">Documentation</a>
              </li>
              <li>
                <a
                  href="https://github.com/klajdm/ngx-notitia/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="footer-link"
                  >Issues</a
                >
              </li>
            </ul>
          </div>

          <!-- Community -->
          <div class="md:me-6">
            <h4 class="text-sm font-semibold footer-heading uppercase tracking-wider mb-4">
              Community
            </h4>
            <ul class="space-y-2">
              <li>
                <a
                  href="https://github.com/klajdm/ngx-notitia/discussions"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="footer-link"
                  >Discussions</a
                >
              </li>
              <li>
                <a routerLink="/development/contributing" class="footer-link">Contributing</a>
              </li>
              <li>
                <a routerLink="/development/code-of-conduct" class="footer-link">Code of Conduct</a>
              </li>
              <li>
                <a routerLink="/license" class="footer-link">License</a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div class="mt-8 pt-8" style="border-top: 1px solid var(--color-footer-border)">
        <div
          class="flex flex-col md:flex-row justify-between items-center text-center md:text-left"
        >
          <p class="footer-text text-sm">© {{ currentYear }} ngx-notitia. Licensed under MIT.</p>
          <p class="footer-text text-sm mt-2 md:mt-0">
            Built with ❤️ by
            <a
              href="https://klajdimurataj.dev"
              target="_blank"
              rel="noopener noreferrer"
              class="text-primary hover:underline"
              >Klajdi Murataj</a
            >
            for the Angular community
          </p>
        </div>
      </div>
    </div>
  `,
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}

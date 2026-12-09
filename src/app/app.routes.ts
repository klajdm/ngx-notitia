import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('../app/main/main.component').then(m => m.MainComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        // Homepage/Introduction
        loadComponent: () => import('../app/main/home/home.component').then(m => m.HomeComponent),
        title: 'Angular Notitia | A toastr library for Angular',
        data: {
          description:
            'Angular Notitia: toastr for Angular with modern toast notifications. Angular toasts with glass theme, avatars, icons, action buttons, loading and promise toasts, signals, dark mode and swipe-to-dismiss.',
        },
      },
      {
        path: 'documentation',
        loadComponent: () =>
          import('./main/documentation/documentation.component').then(
            m => m.DocumentationComponent,
          ),
        title: 'Documentation | Angular Notitia, Angular Toasts',
        data: {
          description:
            'Install, configure and customize ngx-notitia (angular notitia toasts): setup, global and per-toast options, ToastrService API, promise toasts, custom toasts and accessibility.',
        },
      },
      {
        path: 'development/contributing',
        loadComponent: () =>
          import('./main/contributing/contributing.component').then(m => m.ContributingComponent),
        title: 'Contributing | Angular Notitia',
        data: {
          description:
            'How to report bugs, propose features and contribute code or docs to ngx-notitia.',
        },
      },
      {
        path: 'development/code-of-conduct',
        loadComponent: () =>
          import('./main/code-of-conduct/code-of-conduct.component').then(
            m => m.CodeOfConductComponent,
          ),
        title: 'Code of Conduct | Angular Notitia',
        data: {
          description: 'The community guidelines for participating in the ngx-notitia project.',
        },
      },
      {
        path: 'license',
        loadComponent: () =>
          import('./main/license/license.component').then(m => m.LicenseComponent),
        title: 'License | Angular Notitia',
        data: {
          description: 'ngx-notitia is open source software released under the MIT license.',
        },
      },
    ],
  },
  {
    path: '**',
    loadComponent: () =>
      import('../app/main/not-found/not-found.component').then(m => m.NotFoundComponent),
    title: 'Not Found',
    data: { noindex: true },
  },
];

import { DefaultNoComponentGlobalConfig, GlobalConfig, TOAST_CONFIG } from './toastr-config';
import { EnvironmentProviders, makeEnvironmentProviders, Provider } from '@angular/core';
import { Toast } from './toast/toast.component';
import { DefaultNoAnimationsGlobalConfig } from './toast-noanimation/toast-noanimation.component';

export const DefaultGlobalConfig: GlobalConfig = {
  ...DefaultNoComponentGlobalConfig,
  toastComponent: Toast,
};

/**
 * @description
 * Provides the `TOAST_CONFIG` token with the given config.
 *
 * @param config The config to configure toastr.
 * @returns The environment providers.
 *
 * @example
 * ```ts
 * import { provideToastr } from 'ngx-notitia';
 *
 * bootstrap(AppComponent, {
 *   providers: [
 *     provideToastr({
 *       timeOut: 2000,
 *       positionClass: 'toast-top-right',
 *     }),
 *   ],
 * })
 */
export const provideToastr = (config: Partial<GlobalConfig> = {}): EnvironmentProviders => {
  const providers: Provider[] = [
    {
      provide: TOAST_CONFIG,
      useValue: {
        default: DefaultGlobalConfig,
        config,
      },
    },
  ];

  return makeEnvironmentProviders(providers);
};

/**
 * Same as {@link provideToastr} but renders toasts without enter/exit animations.
 *
 * @example
 * ```ts
 * bootstrapApplication(AppComponent, {
 *   providers: [provideToastrNoAnimation({ timeOut: 3000 })],
 * });
 * ```
 */
export const provideToastrNoAnimation = (
  config: Partial<GlobalConfig> = {},
): EnvironmentProviders =>
  makeEnvironmentProviders([
    {
      provide: TOAST_CONFIG,
      useValue: { default: DefaultNoAnimationsGlobalConfig, config },
    },
  ]);

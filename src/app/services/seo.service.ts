import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

const ORIGIN = 'https://ngx-notitia.vercel.app';

/** Keeps canonical URL, description, social tags and robots in sync with the current route. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private router = inject(Router);
  private meta = inject(Meta);
  private title = inject(Title);
  private document = inject(DOCUMENT);

  init(): void {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      const leaf = this.leaf(this.router.routerState.snapshot.root);
      const data = leaf.data as { description?: string; noindex?: boolean };
      const url = ORIGIN + this.router.url.split(/[?#]/)[0];
      const title = this.title.getTitle();

      if (data.description) {
        this.meta.updateTag({ name: 'description', content: data.description });
        this.meta.updateTag({ property: 'og:description', content: data.description });
        this.meta.updateTag({ name: 'twitter:description', content: data.description });
      }
      this.meta.updateTag({ property: 'og:title', content: title });
      this.meta.updateTag({ name: 'twitter:title', content: title });
      this.meta.updateTag({ property: 'og:url', content: url });
      this.meta.updateTag({ name: 'robots', content: data.noindex ? 'noindex' : 'index,follow' });
      this.setCanonical(data.noindex ? null : url);
    });
  }

  private leaf(route: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
    while (route.firstChild) route = route.firstChild;
    return route;
  }

  private setCanonical(url: string | null): void {
    const head = this.document.head;
    let link = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!url) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      head.appendChild(link);
    }
    link.href = url;
  }
}

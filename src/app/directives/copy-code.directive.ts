import { afterNextRender, Directive, ElementRef, inject } from '@angular/core';

/** Adds a "Copy" button to every <pre> block it is applied to. */
@Directive({ selector: 'pre' })
export class CopyCodeDirective {
  private readonly pre = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    afterNextRender(() => this.addButton());
  }

  private addButton(): void {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code to clipboard');
    button.className =
      'absolute top-2 right-2 rounded-md bg-gray-700 px-2 py-1 text-xs font-medium text-gray-100 shadow ' +
      'hover:bg-gray-600 focus-visible:outline-2 focus-visible:outline-offset-2';
    let timer: ReturnType<typeof setTimeout> | undefined;
    button.addEventListener('click', async () => {
      const code = this.pre.querySelector('code')?.textContent ?? '';
      try {
        await navigator.clipboard.writeText(code);
        button.textContent = 'Copied!';
      } catch {
        button.textContent = 'Press Ctrl+C';
      }
      clearTimeout(timer);
      timer = setTimeout(() => (button.textContent = 'Copy'), 1800);
    });
    // The button lives next to the <pre> (not inside it) so it stays put while the code
    // scrolls horizontally.
    const wrapper = document.createElement('div');
    wrapper.className = 'relative';
    this.pre.parentNode?.insertBefore(wrapper, this.pre);
    wrapper.append(this.pre, button);
  }
}

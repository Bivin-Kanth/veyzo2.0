import { useLayoutEffect } from 'react';

const VIEWPORT = 'width=device-width,initial-scale=1';

/* Sets the tab title, and marks <body> so index.css can paint that page's background. */
export function usePage(page, title, viewport = VIEWPORT) {
  useLayoutEffect(() => {
    document.title = title;
    document.querySelector('meta[name=viewport]').content = viewport;
    document.body.classList.add('page-' + page);
    return () => document.body.classList.remove('page-' + page);
  }, [page, title, viewport]);
}

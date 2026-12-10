import { useEffect } from 'react';

const BASE_TITLE = 'KITC — Kasturi IT Club | Code. Create. Conquer.';

/**
 * Sets the page title and meta description for the current route.
 * Call it from any page: `useMeta({ title: 'About', description: '…' })`.
 */
export function useMeta({ title, description } = {}) {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} | KITC — Kasturi IT Club` : BASE_TITLE;
    return () => {
      document.title = previous;
    };
  }, [title]);

  useEffect(() => {
    if (!description) return undefined;
    const tag = document.querySelector('meta[name="description"]');
    if (!tag) return undefined;
    const previous = tag.getAttribute('content');
    tag.setAttribute('content', description);
    return () => {
      if (previous !== null) tag.setAttribute('content', previous);
    };
  }, [description]);
}

export default useMeta;

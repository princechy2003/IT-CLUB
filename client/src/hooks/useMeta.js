import { useEffect } from 'react';

const BASE_TITLE = 'KITC — Kasturi IT Club | Code. Create. Conquer.';
const SITE = 'KITC — Kasturi IT Club';
const ORIGIN = 'https://kitc-club.embarko.app';
const IMAGE = `${ORIGIN}/brand/hero-campus.jpg`;

/** Set one meta tag and return a function that restores the old value. */
const setMeta = (selector, attr, value) => {
  const tag = document.head.querySelector(selector);
  if (!tag) return () => {};
  const previous = tag.getAttribute(attr);
  tag.setAttribute(attr, value);
  return () => {
    if (previous === null) tag.removeAttribute(attr);
    else tag.setAttribute(attr, previous);
  };
};

/**
 * Sets the page title, description and share tags for the current route.
 * Call it from any page: `useMeta({ title: 'About', description: '…' })`.
 */
export function useMeta({ title, description, image } = {}) {
  const pageTitle = title ? `${title} | KITC — Kasturi IT Club` : BASE_TITLE;
  const pageUrl = `${ORIGIN}${window.location.pathname}`;
  const pageImage = image || IMAGE;

  useEffect(() => {
    const previous = document.title;
    document.title = pageTitle;
    return () => {
      document.title = previous;
    };
  }, [pageTitle]);

  useEffect(() => {
    if (!description) return undefined;
    const restore = [
      setMeta('meta[name="description"]', 'content', description),
      setMeta('meta[property="og:description"]', 'content', description),
      setMeta('meta[name="twitter:description"]', 'content', description),
    ];
    return () => restore.forEach((undo) => undo());
  }, [description]);

  useEffect(() => {
    const restore = [
      setMeta('meta[property="og:title"]', 'content', title ? `${title} · ${SITE}` : SITE),
      setMeta('meta[name="twitter:title"]', 'content', title ? `${title} · ${SITE}` : SITE),
      setMeta('meta[property="og:url"]', 'content', pageUrl),
      setMeta('link[rel="canonical"]', 'href', pageUrl),
      setMeta('meta[property="og:image"]', 'content', pageImage),
      setMeta('meta[name="twitter:image"]', 'content', pageImage),
    ];
    return () => restore.forEach((undo) => undo());
  }, [title, pageUrl, pageImage]);
}

export default useMeta;

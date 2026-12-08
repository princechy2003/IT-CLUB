import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

export function useMeta() {
  const location = useLocation();
  const { title, meta, link } = Helmet.use(document.title, {
    defaultTitle: 'KITC — Kasturi IT Club',
    titleTemplate: '%s | KITC Hackfest',
    meta: [
      { name: 'description', content: 'KITC is the student-led IT club of Kasturi College, Itahari — home of KITC Hackfest, workshops, bootcamps and a community of builders from across eastern Nepal.' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
      { charset: 'UTF-8' },
      { name: 'theme-color', content: '#006837' },
      { name: 'format-detection', content: 'telephone=no' },
    ],
    link: [
      { rel: 'icon', type: 'image/png', href: '/brand/kitc-mark-192.png' },
      { rel: 'apple-touch-icon', href: '/brand/kitc-mark-192.png' },
    ],
  });

  // Update document title from helmet
  useEffect(() => {
    const oldTitle = document.title;
    const newTitle = typeof title === 'string' ? title : defaultTitle;
    document.title = newTitle;
    return () => {
      document.title = oldTitle;
    };
  }, [title]);

  // Apply additional meta tags beyond what helmet sets
  useEffect(() => {
    if (meta) {
      meta.forEach((m) => {
        if (m.name === 'description') {
          const existing = document.querySelector('meta[name="description"]');
          if (existing && !existing.getAttribute('content')?.includes(m.content)) {
            existing.setAttribute('content', m.content);
          }
        }
      });
    }
  }, [meta]);

  return null;
}

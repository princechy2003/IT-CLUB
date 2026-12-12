import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../services/api';

// Count one visit per page view for the admin analytics dashboard. It is
// fire-and-forget and never blocks the page, so a failed ping is harmless.
export default function VisitTracker() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Do not count admin, dashboard or judge pages — only the public site.
    if (/^\/(admin|dashboard|judge)(\/|$)/.test(pathname)) return undefined;
    const timer = setTimeout(() => {
      api.post('/content/visit', { path: pathname }).catch(() => {});
    }, 400);
    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}

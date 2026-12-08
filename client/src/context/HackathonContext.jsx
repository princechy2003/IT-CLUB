import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import hackApi from '../services/hackApi';

export const HackathonContext = createContext(null);

export function HackathonProvider({ children }) {
  const [hackathon, setHackathon] = useState(null);
  const [stats, setStats] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [settingsResult, hackResult] = await Promise.allSettled([hackApi.settings(), hackApi.current()]);

    if (settingsResult.status === 'fulfilled') setSettings(settingsResult.value.data.settings);
    if (hackResult.status === 'fulfilled') {
      setHackathon(hackResult.value.data.hackathon);
      setStats(hackResult.value.data.stats);
    } else {
      setHackathon(null);
      setStats(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const value = useMemo(
    () => ({
      hackathon,
      stats,
      settings,
      loading,
      refresh: load,
      clubName: settings?.club_name || 'KITC — Kasturi IT Club',
      tagline: settings?.tagline || 'Code. Create. Conquer.',
    }),
    [hackathon, stats, settings, loading, load]
  );

  return <HackathonContext.Provider value={value}>{children}</HackathonContext.Provider>;
}

export default HackathonContext;

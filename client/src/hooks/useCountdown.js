import { useEffect, useMemo, useState } from 'react';

const pad = (value) => String(Math.max(value, 0)).padStart(2, '0');

export default function useCountdown(targetDate) {
  const target = useMemo(() => (targetDate ? new Date(targetDate).getTime() : null), [targetDate]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!target) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [target]);

  return useMemo(() => {
    if (!target) {
      return { days: '00', hours: '00', minutes: '00', seconds: '00', isPast: false, total: 0, label: 'TBA' };
    }
    const diff = target - now;
    const isPast = diff <= 0 || Number.isNaN(diff);
    const total = Math.max(diff, 0);
    const days = Math.floor(total / 86400000);
    const hours = Math.floor((total % 86400000) / 3600000);
    const minutes = Math.floor((total % 3600000) / 60000);
    const seconds = Math.floor((total % 60000) / 1000);

    let label = 'Live now';
    if (isPast) label = 'Finished';
    else if (days > 0) label = `${days} day${days === 1 ? '' : 's'} to go`;
    else label = `${hours}h ${pad(minutes)}m to go`;

    return {
      days: pad(days),
      hours: pad(hours),
      minutes: pad(minutes),
      seconds: pad(seconds),
      isPast,
      total,
      label,
      raw: { days, hours, minutes, seconds },
    };
  }, [target, now]);
}

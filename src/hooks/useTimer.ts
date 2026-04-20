import { useState, useEffect } from 'react';
import { getRemainingSeconds } from '../utils/parking';

export function useTimer(startTime: string | null, durationMinutes: number | null) {
  const [seconds, setSeconds] = useState<number>(0);

  useEffect(() => {
    if (!startTime || !durationMinutes) return;
    setSeconds(getRemainingSeconds(startTime, durationMinutes));

    const interval = setInterval(() => {
      setSeconds(getRemainingSeconds(startTime, durationMinutes));
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, durationMinutes]);

  const isOvertime = seconds < 0;
  const isWarning = seconds >= 0 && seconds < 300; // last 5 min

  return { seconds, isOvertime, isWarning };
}

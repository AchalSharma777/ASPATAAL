import { useEffect, useState } from 'react';

interface CountdownTimerProps {
  targetTime: string;
}

export function CountdownTimer({ targetTime }: CountdownTimerProps) {
  const [now, setNow] = useState(Date.now());
  const target = new Date(targetTime).getTime();

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const diff = target - now;

  if (diff <= 0) {
    return (
      <div className="text-center py-6">
        <div className="text-3xl font-bold text-green-600 mb-2">Your slot is now!</div>
        <div className="text-gray-500">Please proceed to the facility.</div>
      </div>
    );
  }

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  const padded = (n: number) => n.toString().padStart(2, '0');

  return (
    <div className="flex items-center justify-center gap-3 sm:gap-4">
      <TimeBlock value={padded(hours)} label="Hours" />
      <span className="text-3xl sm:text-4xl font-bold text-amber-500">:</span>
      <TimeBlock value={padded(minutes)} label="Minutes" />
      <span className="text-3xl sm:text-4xl font-bold text-amber-500">:</span>
      <TimeBlock value={padded(seconds)} label="Seconds" />
    </div>
  );
}

function TimeBlock({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="bg-gradient-to-br from-amber-400 to-yellow-500 text-white font-mono font-bold text-2xl sm:text-4xl rounded-xl px-3 sm:px-5 py-2 sm:py-3 shadow-lg min-w-[60px] sm:min-w-[80px] tabular-nums">
        {value}
      </div>
      <div className="text-xs text-gray-500 mt-1 font-medium">{label}</div>
    </div>
  );
}

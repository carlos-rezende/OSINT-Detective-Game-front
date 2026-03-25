import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

export function Timer() {
  const { timerStarted, elapsedSeconds, tickTimer } = useGameStore();

  useEffect(() => {
    if (!timerStarted) return;
    const id = setInterval(tickTimer, 1000);
    return () => clearInterval(id);
  }, [timerStarted, tickTimer]);

  const m = Math.floor(elapsedSeconds / 60);
  const s = elapsedSeconds % 60;

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-hacker-card border border-hacker-border">
      <span className="text-hacker-cyan text-sm">⏱</span>
      <span className="font-mono font-semibold text-hacker-green">
        {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
      </span>
    </div>
  );
}

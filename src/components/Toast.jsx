import { useGameStore } from '../store/gameStore';

export function Toast() {
  const toasts = useGameStore((s) => s.toasts);
  const filtered = toasts.filter((t) => t.type !== 'clue');

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {filtered.map((t) => (
        <div
          key={t.id}
          className={`
            px-4 py-3 rounded-lg border font-mono text-sm shadow-lg animate-[fadeIn_0.3s_ease]
            ${t.type === 'success' ? 'bg-hacker-green/10 border-hacker-green text-hacker-green' : ''}
            ${t.type === 'error' ? 'bg-hacker-red/10 border-hacker-red text-hacker-red' : ''}
            ${t.type === 'info' ? 'bg-hacker-cyan/10 border-hacker-cyan text-hacker-cyan' : ''}
          `}
        >
          {t.msg}
        </div>
      ))}
    </div>
  );
}

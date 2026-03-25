import { useGlobalMissionsStore, GLOBAL_MISSIONS } from '../store/globalMissionsStore';

export function GlobalMissionsCard() {
  const completed = useGlobalMissionsStore((s) => s.completed);

  return (
    <div className="bg-hacker-card border border-hacker-border rounded-lg p-4">
      <h3 className="text-sm font-semibold text-hacker-cyan mb-3">🎯 Missões globais</h3>
      <div className="space-y-2 max-h-48 overflow-auto">
        {GLOBAL_MISSIONS.map((m) => {
          const isDone = completed.includes(m.id);
          return (
            <div
              key={m.id}
              className={`flex items-start gap-2 p-2 rounded text-xs ${
                isDone ? 'bg-hacker-green/10 border border-hacker-green/30' : 'bg-hacker-bg border border-hacker-border/50'
              }`}
            >
              <span className="text-base">{m.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-gray-300">{m.title}</div>
                <div className="text-gray-500 text-[10px]">{m.description}</div>
                {!isDone && (
                  <span className="text-hacker-cyan text-[10px]">+{m.xpReward} XP</span>
                )}
                {isDone && <span className="text-hacker-green text-[10px]">✓ Concluída</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { useDailyMissionsStore, DAILY_MISSIONS } from '../store/dailyMissionsStore';

export function DailyMissionsCard() {
  const completed = useDailyMissionsStore((s) => s.completed);

  return (
    <div className="bg-hacker-card border border-hacker-border rounded-lg p-4">
      <h3 className="text-sm font-semibold text-hacker-cyan mb-3">📋 Missões do Dia</h3>
      <div className="space-y-2">
        {DAILY_MISSIONS.map((m) => (
          <div
            key={m.id}
            className={`flex justify-between items-center py-2 text-sm ${
              completed.includes(m.id) ? 'opacity-60' : ''
            }`}
          >
            <span className="text-gray-400">{m.title}</span>
            <span className="text-hacker-green text-xs">
              {completed.includes(m.id) ? '✓' : `+${m.xpReward} XP`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

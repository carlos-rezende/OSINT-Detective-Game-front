import { ACHIEVEMENTS } from '../store/achievementStore';
import { useAchievementStore } from '../store/achievementStore';

export function AchievementsPage() {
  const unlocked = useAchievementStore((s) => s.unlocked);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-hacker-green mb-6">🏆 Conquistas</h1>
      <p className="text-gray-500 mb-8">
        {unlocked.length} de {ACHIEVEMENTS.length} desbloqueadas
      </p>
      <div className="grid gap-4">
        {ACHIEVEMENTS.map((a) => {
          const isUnlocked = unlocked.includes(a.id);
          return (
            <div
              key={a.id}
              className={`flex items-center gap-4 p-4 rounded-lg border ${
                isUnlocked ? 'border-hacker-green bg-hacker-green/5' : 'border-hacker-border opacity-60'
              }`}
            >
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl ${
                  isUnlocked ? 'bg-hacker-green/20' : 'bg-hacker-bg'
                }`}
              >
                {a.icon}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-200">{a.title}</h3>
                <p className="text-sm text-gray-500">{a.description}</p>
              </div>
              <div className="text-right">
                <span className="text-hacker-cyan font-mono">+{a.xpReward} XP</span>
                {isUnlocked && (
                  <div className="text-xs text-hacker-green mt-1">✓ Desbloqueada</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

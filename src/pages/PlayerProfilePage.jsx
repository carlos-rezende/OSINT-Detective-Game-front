import { usePlayerStore, getXPProgress } from '../store/playerStore';
import { useAchievementStore } from '../store/achievementStore';
import { useStreakStore } from '../store/streakStore';
import { ACHIEVEMENTS } from '../store/achievementStore';
import { useGameStore } from '../store/gameStore';

export function PlayerProfilePage() {
  const username = usePlayerStore((s) => s.username);
  const avatar = usePlayerStore((s) => s.avatar);
  const xp = usePlayerStore((s) => s.xp);
  const investigationHistory = usePlayerStore((s) => s.investigationHistory);
  const phishingHistory = usePlayerStore((s) => s.phishingHistory) || [];
  const streak = useStreakStore((s) => s.streak);
  const unlockedAchievements = useAchievementStore((s) => s.unlocked);
  const setScreen = useGameStore((s) => s.setScreen);

  const { level, progress, xpToNext } = getXPProgress(xp);
  const bestScore = investigationHistory.length
    ? Math.max(...investigationHistory.map((h) => h.score))
    : 0;
  const bestPhishingScore = phishingHistory.length
    ? Math.max(...phishingHistory.map((h) => h.score))
    : 0;
  const skills = usePlayerStore((s) => s.skills) || { osint: 0, phishing: 0, analysis: 0 };
  const phishingTier = usePlayerStore((s) => s.getPhishingTier?.()) ?? { id: 'iniciante', label: 'Iniciante', icon: '🌱' };
  const phishingStats = usePlayerStore((s) => s.getPhishingStats?.()) ?? {};
  const isRecovery = usePlayerStore((s) => s.getIsInRecoveryMode?.()) ?? false;
  const playerStyle = usePlayerStore((s) => s.getPlayerStyle?.()) ?? { label: 'Recruta', icon: '🌱', desc: 'Em evolução' };
  const reputationEvolution = usePlayerStore((s) => s.getReputationEvolution?.()) ?? [];
  const skillsForChart = usePlayerStore((s) => s.getSkillsForChart?.()) ?? [];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-6 mb-8 p-6 bg-hacker-card border border-hacker-border rounded-lg">
        <div className="w-20 h-20 rounded-full bg-hacker-bg border-2 border-hacker-cyan flex items-center justify-center text-4xl">
          {avatar}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-200">{username || 'Agente'}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className="px-2 py-0.5 rounded bg-hacker-cyan/20 text-hacker-cyan text-sm font-semibold">
              Nível {level}
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 text-sm font-medium">
              {playerStyle.icon} {playerStyle.label}
            </span>
            <span className="text-gray-500 text-sm">{xp} XP</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">{playerStyle.desc}</p>
          <div className="mt-2 h-2 bg-hacker-bg rounded overflow-hidden">
            <div
              className="h-full bg-hacker-green transition-all duration-500"
              style={{ width: `${Math.min(100, progress * 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">{xpToNext} XP para o próximo nível</p>
        </div>
      </div>

      <div className="grid gap-6">
        <div className="bg-hacker-card border border-hacker-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-hacker-cyan mb-4">Skills</h2>
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="p-3 bg-hacker-bg rounded text-center">
              <div className="text-lg font-bold text-hacker-green">{skills.osint}</div>
              <div className="text-xs text-gray-500">OSINT XP</div>
            </div>
            <div className="p-3 bg-hacker-bg rounded text-center">
              <div className="text-lg font-bold text-hacker-cyan">{skills.phishing}</div>
              <div className="text-xs text-gray-500">Phishing XP</div>
            </div>
            <div className="p-3 bg-hacker-bg rounded text-center">
              <div className="text-lg font-bold text-amber-400">{skills.analysis}</div>
              <div className="text-xs text-gray-500">Análise XP</div>
            </div>
          </div>
          <h2 className="text-lg font-semibold text-hacker-cyan mb-4">Estatísticas</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-hacker-bg rounded">
              <div className="text-2xl font-bold text-hacker-green">{investigationHistory.length}</div>
              <div className="text-xs text-gray-500">Casos OSINT</div>
            </div>
            <div className="text-center p-3 bg-hacker-bg rounded">
              <div className="text-2xl font-bold text-hacker-cyan">{phishingHistory.length}</div>
              <div className="text-xs text-gray-500">Phishing</div>
            </div>
            <div className="text-center p-3 bg-hacker-bg rounded">
              <div className="text-2xl font-bold text-hacker-green">{Math.max(bestScore, bestPhishingScore)}</div>
              <div className="text-xs text-gray-500">Melhor score</div>
            </div>
            <div className="text-center p-3 bg-hacker-bg rounded">
              <div className="text-2xl font-bold text-amber-400">{streak}</div>
              <div className="text-xs text-gray-500">Dias seguidos</div>
            </div>
            <div className="text-center p-3 bg-hacker-bg rounded">
              <div className="text-2xl font-bold text-hacker-cyan">{phishingStats.reputation ?? 50}</div>
              <div className="text-xs text-gray-500">Reputação</div>
            </div>
          </div>
        </div>

        <div className="bg-hacker-card border border-hacker-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-hacker-cyan mb-4">Performance Phishing</h2>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="text-2xl">{phishingTier.icon}</span>
            <span className="font-semibold text-gray-200">{phishingTier.label}</span>
            {isRecovery && (
              <span className="text-xs px-2 py-1 rounded bg-amber-500/20 text-amber-400" title="Dificuldade reduzida após 3 falhas seguidas.">
                Modo recuperação — alvos mais tolerantes
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            <div className="p-3 bg-hacker-bg rounded">
              <div className="text-xl font-bold text-hacker-green">{phishingStats.successRate ?? 0}%</div>
              <div className="text-xs text-gray-500">Taxa de sucesso</div>
            </div>
            <div className="p-3 bg-hacker-bg rounded">
              <div className="text-xl font-bold text-hacker-cyan">{phishingStats.recentSuccessRate ?? '-'}%</div>
              <div className="text-xs text-gray-500">Últimas 10 sessões</div>
            </div>
            <div className="p-3 bg-hacker-bg rounded">
              <div className="text-xl font-bold text-gray-300">
                {phishingStats.trend === 'up' ? '↑' : phishingStats.trend === 'down' ? '↓' : '→'}
              </div>
              <div className="text-xs text-gray-500">Evolução</div>
            </div>
            <div className="p-3 bg-hacker-bg rounded">
              <div className="text-xl font-bold text-amber-400">{phishingStats.totalSessions ?? 0}</div>
              <div className="text-xs text-gray-500">Total sessões</div>
            </div>
          </div>
          {(phishingStats.lastSessions?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-medium text-hacker-cyan mb-2">Últimas sessões</h3>
              <div className="space-y-1.5 max-h-32 overflow-auto">
                {phishingStats.lastSessions.map((h, i) => (
                  <div key={i} className="flex justify-between items-center text-sm py-1.5 border-b border-hacker-border/50">
                    <span className="text-gray-400 truncate max-w-[140px]">{h.targetName}</span>
                    <span className={`font-mono ${h.success ? 'text-hacker-green' : h.outcome === 'blocked' ? 'text-hacker-red' : 'text-amber-400'}`}>
                      {h.success ? '✓' : h.outcome === 'blocked' ? '✗' : '~'} {h.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-hacker-card border border-hacker-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-hacker-cyan mb-4">Evolução</h2>
          <div className="space-y-4">
            {(reputationEvolution?.length ?? 0) > 1 && (
              <div>
                <h3 className="text-sm text-gray-500 mb-2">Reputação (últimas sessões)</h3>
                <div className="flex items-end gap-1 h-16">
                  {reputationEvolution.map((p, i) => (
                    <div
                      key={i}
                      className="flex-1 min-w-[6px] rounded-t bg-hacker-cyan/60 hover:bg-hacker-cyan transition"
                      style={{ height: `${p.reputation}%` }}
                      title={`${p.reputation}`}
                    />
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Antes</span>
                  <span>Agora</span>
                </div>
              </div>
            )}
            {skillsForChart.length > 0 && (
              <div>
                <h3 className="text-sm text-gray-500 mb-2">Skills</h3>
                <div className="space-y-2">
                  {skillsForChart.map((s) => (
                    <div key={s.key} className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 w-20">{s.label}</span>
                      <div className="flex-1 h-4 bg-hacker-bg rounded overflow-hidden">
                        <div
                          className={`h-full rounded transition-all duration-500 ${
                            s.key === 'osint' ? 'bg-hacker-green' : s.key === 'phishing' ? 'bg-hacker-cyan' : 'bg-amber-500'
                          }`}
                          style={{ width: `${s.max > 0 ? (s.value / s.max) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono w-12 text-right">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-hacker-card border border-hacker-border rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-hacker-cyan">Histórico OSINT</h2>
            <button
              onClick={() => {
                setScreen('home');
                useGameStore.getState().setModule(null);
              }}
              className="text-sm text-hacker-cyan hover:underline"
            >
              Jogar
            </button>
          </div>
          <div className="space-y-2 max-h-60 overflow-auto">
            {investigationHistory.length === 0 ? (
              <p className="text-gray-500 text-sm">Nenhuma investigação ainda.</p>
            ) : (
              investigationHistory.slice(0, 10).map((h, i) => (
                <div key={i} className="flex justify-between items-center py-2 border-b border-hacker-border text-sm">
                  <span className="text-gray-300">{h.caseName}</span>
                  <span className="text-hacker-green font-mono">{h.score} pts</span>
                  <span className="text-gray-500 text-xs">{Math.floor(h.time / 60)}m{h.time % 60}s</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-hacker-card border border-hacker-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-hacker-cyan mb-4">Conquistas</h2>
          <div className="flex gap-2 flex-wrap">
            {ACHIEVEMENTS.slice(0, 6).map((a) => (
              <div
                key={a.id}
                className={`flex items-center gap-2 px-3 py-2 rounded border ${
                  unlockedAchievements.includes(a.id) ? 'border-hacker-green bg-hacker-green/10' : 'border-hacker-border opacity-50'
                }`}
              >
                <span className="text-xl">{a.icon}</span>
                <div>
                  <div className="text-sm font-medium text-gray-300">{a.title}</div>
                  <div className="text-xs text-gray-500">{a.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

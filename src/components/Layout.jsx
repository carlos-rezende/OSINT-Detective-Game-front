import { useGameStore } from '../store/gameStore';
import { usePlayerStore, getXPProgress } from '../store/playerStore';
import { useThemeStore, THEMES, applyTheme } from '../store/themeStore';
import { useStreakStore } from '../store/streakStore';
import { useSessionStore } from '../store/sessionStore';
import { Timer } from './Timer';
import { DiscoveredDataPanel } from './DiscoveredDataPanel';

const BREADCRUMBS = {
  home: [{ label: 'Dashboard', active: true }],
  'osint-cases': [
    { label: 'Dashboard', active: false },
    { label: 'OSINT Detective', active: true }
  ],
  briefing: [
    { label: 'Dashboard', active: false },
    { label: 'OSINT', active: false },
    { label: 'Briefing', active: true }
  ],
  investigation: [
    { label: 'Dashboard', active: false },
    { label: 'OSINT', active: false },
    { label: 'Investigação', active: true }
  ],
  result: [
    { label: 'Dashboard', active: false },
    { label: 'OSINT', active: false },
    { label: 'Resultado', active: true }
  ],
  'phishing-target': [
    { label: 'Dashboard', active: false },
    { label: 'Phishing Simulator', active: true }
  ],
  'phishing-approach': [
    { label: 'Dashboard', active: false },
    { label: 'Phishing', active: false },
    { label: 'Abordagem', active: true }
  ],
  'phishing-message': [
    { label: 'Dashboard', active: false },
    { label: 'Phishing', active: false },
    { label: 'Mensagem', active: true }
  ],
  'phishing-response': [
    { label: 'Dashboard', active: false },
    { label: 'Phishing', active: false },
    { label: 'Resposta', active: true }
  ],
  'phishing-result': [
    { label: 'Dashboard', active: false },
    { label: 'Phishing', active: false },
    { label: 'Resultado', active: true }
  ],
  ranking: [{ label: 'Ranking', active: true }],
  globalRanking: [{ label: 'Ranking Global', active: true }]
};

const BREADCRUMBS_EXT = {
  ...BREADCRUMBS,
  profile: [{ label: 'Perfil', active: true }],
  achievements: [{ label: 'Conquistas', active: true }],
  'story-mode': [{ label: 'Dashboard', active: false }, { label: 'Modo História', active: true }]
};

export function Layout({ children }) {
  const screen = useGameStore((s) => s.screen);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const setSoundEnabled = useGameStore((s) => s.setSoundEnabled);
  const difficulty = useGameStore((s) => s.difficulty);
  const showTimer = ['investigation', 'briefing'].includes(screen);
  const bc = BREADCRUMBS_EXT[screen] || BREADCRUMBS.home;
  const discoveredData = useSessionStore((s) => s.discoveredData);
  const hasDiscoveredData = (discoveredData?.emails?.length || 0) + (discoveredData?.usernames?.length || 0) > 0;
  const xp = usePlayerStore((s) => s.xp);
  const avatar = usePlayerStore((s) => s.avatar);
  const username = usePlayerStore((s) => s.username);
  const streak = useStreakStore((s) => s.streak);
  const { level, progress } = getXPProgress(xp);
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  return (
    <div className="min-h-screen flex bg-hacker-bg">
      <aside className="w-56 border-r border-hacker-border bg-hacker-card flex flex-col shrink-0">
        <div className="p-6 border-b border-hacker-border">
          <div className="flex items-center gap-2 text-lg font-bold">
            <span className="text-2xl">🛡</span>
            <span>OSINT</span>
            <span className="text-hacker-cyan">LAB</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">Security Training</p>
        </div>
        <nav className="p-4 flex-1">
          <div className="text-xs text-gray-500 font-semibold mb-3">NAVEGAÇÃO</div>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              useGameStore.getState().setScreen('home');
              useGameStore.getState().setModule(null);
            }}
            className={`block py-2 px-3 rounded mb-1 ${screen === 'home' ? 'bg-hacker-cyan/10 text-hacker-cyan' : 'text-gray-400 hover:bg-hacker-border/50'}`}
          >
            📊 Dashboard
          </a>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              useGameStore.getState().setScreen('ranking');
            }}
            className={`block py-2 px-3 rounded mb-1 ${screen === 'ranking' ? 'bg-hacker-cyan/10 text-hacker-cyan' : 'text-gray-400 hover:bg-hacker-border/50'}`}
          >
            🏆 Ranking
          </a>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              useGameStore.getState().setScreen('globalRanking');
            }}
            className={`block py-2 px-3 rounded mb-1 ${screen === 'globalRanking' ? 'bg-hacker-cyan/10 text-hacker-cyan' : 'text-gray-400 hover:bg-hacker-border/50'}`}
          >
            🌐 Global
          </a>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              useGameStore.getState().setScreen('profile');
            }}
            className={`block py-2 px-3 rounded mb-1 ${screen === 'profile' ? 'bg-hacker-cyan/10 text-hacker-cyan' : 'text-gray-400 hover:bg-hacker-border/50'}`}
          >
            👤 Perfil
          </a>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              useGameStore.getState().setScreen('achievements');
            }}
            className={`block py-2 px-3 rounded mb-1 ${screen === 'achievements' ? 'bg-hacker-cyan/10 text-hacker-cyan' : 'text-gray-400 hover:bg-hacker-border/50'}`}
          >
            🏅 Conquistas
          </a>
        </nav>
        {hasDiscoveredData && (
          <div className="p-4 border-b border-hacker-border">
            <DiscoveredDataPanel />
          </div>
        )}
        <div className="p-4 border-t border-hacker-border space-y-2">
          <label className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="rounded"
            />
            Som
          </label>
          <select
            value={difficulty}
            onChange={(e) => useGameStore.setState({ difficulty: e.target.value })}
            className="w-full text-xs bg-hacker-bg border border-hacker-border rounded px-2 py-1 text-gray-400"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <div className="text-xs text-gray-500 mt-2">Tema</div>
          <div className="flex flex-wrap gap-1 mt-1">
            {Object.values(THEMES).map((t) => (
              <button
                key={t.id}
                onClick={() => { setTheme(t.id); applyTheme(t.id); }}
                className={`w-8 h-8 rounded border text-base flex items-center justify-center transition ${
                  theme === t.id ? 'border-hacker-green bg-hacker-green/20' : 'border-hacker-border hover:border-gray-500'
                }`}
                title={t.name}
              >
                {t.icon}
              </button>
            ))}
          </div>
        </div>
        <div className="p-4 border-t border-hacker-border">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full bg-hacker-green animate-pulse" />
            Sistema online
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex justify-between items-center px-6 py-4 border-b border-hacker-border bg-hacker-card">
          <nav className="flex items-center gap-2 text-sm">
            {bc.map((b, i) => (
              <span key={i}>
                <span
                  className={
                    b.active ? 'text-gray-200 font-medium' : 'text-gray-500'
                  }
                >
                  {b.label}
                </span>
                {i < bc.length - 1 && (
                  <span className="text-gray-600 mx-2">/</span>
                )}
              </span>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 min-w-[140px]">
              <div className="flex-1 h-2 bg-hacker-bg rounded overflow-hidden">
                <div className="h-full bg-hacker-green transition-all duration-500" style={{ width: `${progress * 100}%` }} />
              </div>
              <span className="text-xs font-bold text-hacker-cyan shrink-0">Lv.{level}</span>
            </div>
            {streak > 0 && (
              <span className="text-amber-400 text-sm" title={`${streak} dias seguidos`}>🔥 {streak}</span>
            )}
            {showTimer && <Timer />}
            <button
              onClick={() => useGameStore.getState().setScreen('profile')}
              className="flex items-center gap-2 px-3 py-1.5 rounded bg-hacker-card border border-hacker-border hover:border-hacker-cyan/50 transition"
            >
              <span className="w-7 h-7 rounded bg-hacker-cyan/20 flex items-center justify-center text-lg">
                {avatar}
              </span>
              <span className="text-sm text-gray-400">{username || 'Agente'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

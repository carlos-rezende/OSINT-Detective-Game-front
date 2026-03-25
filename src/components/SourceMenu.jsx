import { useGameStore } from '../store/gameStore';

export function SourceMenu({ activeSource, onSelect }) {
  const currentCase = useGameStore((s) => s.currentCase);
  const unlockedSources = useGameStore((s) => s.unlockedSources);

  if (!currentCase?.sources) return null;

  const sources = currentCase.sources;

  return (
    <div className="space-y-2" data-onboarding="source-menu">
      <div className="text-xs text-gray-500 font-semibold mb-3">
        FONTES DE DADOS
      </div>
      {sources.map((s) => {
        const unlocked = unlockedSources.includes(s.id);
        return (
          <button
            key={s.id}
            data-onboarding={s.id === 'google' ? 'source-google' : undefined}
            onClick={() => unlocked && onSelect(s.id)}
            disabled={!unlocked}
            className={`
              w-full flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition
              ${!unlocked ? 'opacity-50 cursor-not-allowed border-hacker-border bg-hacker-bg' : ''}
              ${activeSource === s.id ? 'border-hacker-cyan bg-hacker-cyan/10 text-hacker-cyan' : 'border-hacker-border hover:border-hacker-cyan/50'}
            `}
          >
            <span className="text-lg">{s.icon}</span>
            <span className="flex-1 text-sm">{s.name}</span>
            {!unlocked && (
              <span className="text-xs text-gray-500">🔒</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

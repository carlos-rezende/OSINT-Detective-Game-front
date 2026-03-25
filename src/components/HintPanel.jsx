import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { HINT_PENALTIES } from '../utils/hintConfig';

export function HintPanel() {
  const currentCase = useGameStore((s) => s.currentCase);
  const hintsUnlocked = useGameStore((s) => s.hintsUnlocked);
  const hintsUsed = useGameStore((s) => s.hintsUsed);
  const hintPenalty = useGameStore((s) => s.hintPenalty);
  const useHint = useGameStore((s) => s.useHint);

  const [revealedLevel, setRevealedLevel] = useState(null);

  if (!currentCase?.hints?.length) return null;

  const hints = currentCase.hints;
  const getHintByLevel = (lvl) =>
    hints.find((h) => (typeof h === 'object' ? h.level : h) === lvl);
  const getHintText = (lvl) => {
    const h = getHintByLevel(lvl);
    return typeof h === 'object' ? h.text : null;
  };

  const handleUseHint = (level) => {
    useHint(level);
    setRevealedLevel(level);
  };

  return (
    <div
      className="bg-hacker-card border border-hacker-border rounded-lg p-4 space-y-3"
      data-onboarding="hint-panel"
    >
      <h3 className="text-sm font-semibold text-hacker-cyan flex items-center gap-2">
        💡 Dicas
        {hintPenalty > 0 && (
          <span className="text-amber-400 text-xs font-normal">
            -{hintPenalty} pts
          </span>
        )}
      </h3>

      <p className="text-xs text-amber-400/90 bg-amber-500/5 rounded px-2 py-1 border border-amber-500/20">
        Usar dica reduz sua pontuação
      </p>

      <div className="space-y-2">
        {[1, 2, 3]
          .filter((l) => getHintByLevel(l))
          .map((level) => {
          const unlocked = hintsUnlocked.includes(level);
          const used = hintsUsed.includes(level);
          const text = getHintText(level);
          const penalty = HINT_PENALTIES[level] || 0;
          const isRevealing = revealedLevel === level && used;

          return (
            <div
              key={level}
              className={`
                rounded border overflow-hidden transition-all duration-300
                ${used ? 'border-hacker-cyan/40' : unlocked ? 'border-amber-500/40' : 'border-hacker-border/50 opacity-60'}
              `}
            >
              <div className="flex items-center justify-between px-3 py-2 bg-hacker-bg/50">
                <span className="text-xs font-medium text-gray-400">
                  Dica {level}
                  {used && ` (−${penalty} pts)`}
                </span>
                {unlocked && !used && (
                  <button
                    onClick={() => handleUseHint(level)}
                    className="text-xs px-2 py-1 rounded bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 transition font-semibold"
                  >
                    Ver dica
                  </button>
                )}
              </div>
              {used && text && (
                <div className="px-3 py-2 text-sm text-gray-300 border-t border-hacker-border/50 animate-[fadeIn_0.4s_ease-out]">
                  {text}
                </div>
              )}
              {!unlocked && (
                <div className="px-3 py-1.5 text-xs text-gray-500 bg-hacker-bg/30">
                  Desbloqueia em breve...
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

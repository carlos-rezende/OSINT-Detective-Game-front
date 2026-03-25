import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { useSessionStore } from '../store/sessionStore';

const CLUE_ICONS = {
  username: '👤',
  email: '📧',
  password: '🔑',
  apikey: '🔐',
  phone: '📱',
  location: '📍',
  leak: '⚠️'
};

export function CluePanel() {
  const collectedClues = useGameStore((s) => s.collectedClues);
  const currentCase = useGameStore((s) => s.currentCase);
  const syncFromClues = useSessionStore((s) => s.syncFromClues);
  const discoveredData = useSessionStore((s) => s.discoveredData);
  const setScreen = useGameStore((s) => s.setScreen);
  const setModule = useGameStore((s) => s.setModule);

  useEffect(() => {
    if (collectedClues.length > 0 && currentCase) {
      syncFromClues(collectedClues, currentCase);
    }
  }, [collectedClues, currentCase?.id, syncFromClues]);

  const hasEmailOrUsername = collectedClues.some(
    (c) => c.type === 'email' || c.type === 'username'
  );
  const emailCount = discoveredData?.emails?.length || 0;
  const usernameCount = discoveredData?.usernames?.length || 0;

  if (!currentCase) return null;

  const handleUseInPhishing = () => {
    setModule('phishing');
    setScreen('phishing-target');
  };

  return (
    <div className="bg-hacker-card border border-hacker-border rounded-lg p-4" data-onboarding="clue-panel">
      <h3 className="text-sm font-semibold text-hacker-cyan mb-3">
        PISTAS COLETADAS ({collectedClues.length})
      </h3>
      <div className="space-y-2 max-h-40 overflow-auto">
        {collectedClues.length === 0 ? (
          <p className="text-xs text-gray-500 italic">
            Explore as fontes para coletar pistas...
          </p>
        ) : (
          collectedClues.map((c) => (
            <div
              key={c.id}
              className="flex items-start gap-2 p-2 rounded bg-hacker-bg border border-hacker-border/50 text-xs"
            >
              <span className="text-base">{CLUE_ICONS[c.type] || '📌'}</span>
              <div className="flex-1 min-w-0">
                <div className="text-hacker-green font-mono truncate">
                  {c.value}
                </div>
                <div className="text-gray-500 text-[10px]">
                  Via {c.source}
                  {c.snippet && ` • ${c.snippet.slice(0, 30)}...`}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      {hasEmailOrUsername && (emailCount > 0 || usernameCount > 0) && (
        <div className="mt-3">
          <button
            onClick={handleUseInPhishing}
            className="w-full py-2 text-xs font-semibold rounded bg-hacker-green/20 text-hacker-green border border-hacker-green/40 hover:bg-hacker-green/30 transition"
            title="Use os dados descobertos em uma simulação de phishing"
          >
            🎣 Usar no Phishing
          </button>
          <p className="text-[10px] text-hacker-green/60 mt-1">Dados serão inseridos na mensagem</p>
        </div>
      )}
    </div>
  );
}

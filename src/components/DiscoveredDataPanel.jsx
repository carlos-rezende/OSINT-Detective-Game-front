import { useSessionStore } from '../store/sessionStore';
import { useGameStore } from '../store/gameStore';

export function DiscoveredDataPanel() {
  const discoveredData = useSessionStore((s) => s.discoveredData);
  const currentTarget = useSessionStore((s) => s.currentTarget);
  const setScreen = useGameStore((s) => s.setScreen);
  const setModule = useGameStore((s) => s.setModule);

  const emails = discoveredData?.emails || [];
  const usernames = discoveredData?.usernames || [];
  const hasData = emails.length > 0 || usernames.length > 0;

  const handleUseInPhishing = () => {
    setModule('phishing');
    setScreen('phishing-target');
  };

  if (!hasData) return null;

  return (
    <div className="bg-hacker-card border border-hacker-border rounded-lg p-4">
      <h3 className="text-sm font-semibold text-hacker-cyan mb-3 flex items-center justify-between">
        <span>📋 Dados descobertos</span>
        {hasData && (
          <button
            onClick={handleUseInPhishing}
            className="text-xs px-2 py-1 rounded bg-hacker-green/20 text-hacker-green hover:bg-hacker-green/30 transition border border-hacker-green/40"
            title="Use os dados na simulação de phishing"
          >
            Usar no Phishing →
          </button>
        )}
      </h3>
      <div className="space-y-2 max-h-32 overflow-auto">
        {emails.map((e, i) => (
          <div key={`e-${i}`} className="flex items-center gap-2 text-xs">
            <span>📧</span>
            <span className="text-hacker-green font-mono truncate">
              {typeof e === 'string' ? e : e.value}
            </span>
          </div>
        ))}
        {usernames.map((u, i) => (
          <div key={`u-${i}`} className="flex items-center gap-2 text-xs">
            <span>👤</span>
            <span className="text-hacker-cyan font-mono truncate">
              {typeof u === 'string' ? u : u.value}
            </span>
          </div>
        ))}
        {discoveredData?.passwords?.length > 0 && (
          <div className="text-xs text-gray-500 italic">
            + {discoveredData.passwords.length} senha(s)
          </div>
        )}
      </div>
      {currentTarget?.caseName && (
        <p className="text-[10px] text-gray-600 mt-2">
          De: {currentTarget.caseName}
        </p>
      )}
    </div>
  );
}

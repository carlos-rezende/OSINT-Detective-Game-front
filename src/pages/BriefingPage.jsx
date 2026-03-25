import { useGameStore } from '../store/gameStore';

export function BriefingPage() {
  const currentCase = useGameStore((s) => s.currentCase);
  const startInvestigation = useGameStore((s) => s.startInvestigation);

  if (!currentCase) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-hacker-card border border-hacker-border rounded-lg p-8">
        <span className="text-xs text-hacker-cyan font-semibold tracking-wider">
          BRIEFING
        </span>
        <h1 className="text-2xl font-bold text-gray-200 mt-2 mb-4">
          {currentCase.name}
        </h1>
        <p className="text-gray-500 leading-relaxed mb-8">
          {currentCase.narrative}
        </p>

        <div className="mb-8">
          <h3 className="text-sm font-semibold text-hacker-cyan mb-3">
            OBJETIVOS DA MISSÃO
          </h3>
          <div className="space-y-3">
            {currentCase.objectives?.map((o, i) => (
              <div
                key={o.id}
                className="flex items-center gap-4 p-3 rounded bg-hacker-bg border border-hacker-border"
              >
                <span className="w-8 h-8 rounded bg-hacker-cyan/20 flex items-center justify-center text-hacker-cyan font-bold text-sm">
                  {i + 1}
                </span>
                <span className="text-gray-300">{o.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-sm font-semibold text-hacker-cyan mb-3">
            FONTES DISPONÍVEIS
          </h3>
          <div className="flex flex-wrap gap-2">
            {currentCase.sources?.map((s) => (
              <span
                key={s.id}
                className="px-3 py-1.5 rounded bg-hacker-bg border border-hacker-border text-sm text-gray-400"
              >
                {s.icon} {s.name}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-6 border-t border-hacker-border">
          <p className="text-xs text-gray-500 mb-4">
            O timer iniciará ao clicar em "Iniciar Investigação".
          </p>
          <button
            onClick={startInvestigation}
            className="w-full py-4 bg-hacker-green text-hacker-bg font-bold rounded-lg hover:bg-hacker-green/90 transition"
          >
            Iniciar Investigação
          </button>
        </div>
      </div>
    </div>
  );
}

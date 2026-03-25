import { useGameStore } from "../../store/gameStore";
import { usePhishingStore } from "../../store/phishingStore";

export function PhishingResultPage() {
  const result = usePhishingStore((s) => s.result);
  const outcome = usePhishingStore((s) => s.outcome);
  const target = usePhishingStore((s) => s.target);
  const approach = usePhishingStore((s) => s.approach);
  const resetSession = usePhishingStore((s) => s.resetSession);
  const setScreen = useGameStore((s) => s.setScreen);
  const setModule = useGameStore((s) => s.setModule);

  const handleNewSimulation = () => {
    resetSession();
    setModule(null);
    setScreen("home");
  };

  const handlePlayAgain = () => {
    resetSession();
    setModule("phishing");
    setScreen("phishing-target");
  };

  if (!result) {
    setScreen("phishing-target");
    return null;
  }

  const { score, feedback, breakdown, checks } = result;
  const success = outcome === 'compromised';
  const outcomeLabels = {
    compromised: { label: 'Alvo comprometido', icon: '🎯', cls: 'bg-hacker-green/20 text-hacker-green' },
    blocked: { label: 'Ataque bloqueado', icon: '🛡️', cls: 'bg-hacker-red/20 text-hacker-red' },
    partial_success: { label: 'Sucesso parcial', icon: '⏸️', cls: 'bg-amber-500/20 text-amber-400' }
  };
  const ol = outcomeLabels[outcome] || outcomeLabels.partial_success;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-hacker-green mb-2 flex items-center gap-3">
          Resultado da simulação
        </h1>
        <p className="text-gray-500">
          Alvo: {target?.name} | Abordagem: {approach?.name}
        </p>
      </div>

      <div className="p-6 rounded-lg border border-hacker-border bg-hacker-card mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-lg font-semibold text-gray-300">Pontuação</span>
          <span
            className={`text-3xl font-bold ${
              success ? "text-hacker-green" : outcome === 'blocked' ? "text-hacker-red" : "text-amber-400"
            }`}
          >
            {score}/100
          </span>
        </div>
        <div
          className={`text-center py-3 rounded font-semibold mb-4 ${ol.cls}`}
        >
          {ol.icon} {ol.label}
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Realismo (urgência + CTA + contexto)</span>
            <span className="text-hacker-cyan">{breakdown.realism}/40</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Escolha correta da abordagem</span>
            <span className="text-hacker-cyan">{breakdown.correctApproach}/30</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Texto + naturalidade + linguagem</span>
            <span className="text-hacker-cyan">{breakdown.textQuality}/30</span>
          </div>
        </div>

        <div className="border-t border-hacker-border pt-4">
          <h3 className="text-sm font-semibold text-hacker-cyan mb-2">Regras detectadas</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            <span
              className={`px-2 py-1 rounded text-xs ${
                checks.hasUrgency ? "bg-hacker-green/20 text-hacker-green" : "bg-gray-700 text-gray-500"
              }`}
            >
              Urgência {checks.hasUrgency ? "✓" : "✗"}
            </span>
            <span
              className={`px-2 py-1 rounded text-xs ${
                checks.hasCTA ? "bg-hacker-green/20 text-hacker-green" : "bg-gray-700 text-gray-500"
              }`}
            >
              CTA {checks.hasCTA ? "✓" : "✗"}
            </span>
            <span
              className={`px-2 py-1 rounded text-xs ${
                checks.hasContext ? "bg-hacker-green/20 text-hacker-green" : "bg-gray-700 text-gray-500"
              }`}
            >
              Contexto {checks.hasContext ? "✓" : "✗"}
            </span>
            <span
              className={`px-2 py-1 rounded text-xs ${
                checks.approachMatch ? "bg-hacker-green/20 text-hacker-green" : "bg-gray-700 text-gray-500"
              }`}
            >
              Abordagem {checks.approachMatch ? "✓" : "✗"}
            </span>
          </div>
          <ul className="space-y-1 text-sm text-gray-400">
            {feedback.map((f, i) => (
              <li key={i}>• {f}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={handlePlayAgain}
          className="flex-1 py-3 bg-hacker-cyan/20 text-hacker-cyan font-semibold rounded-lg hover:bg-hacker-cyan/30 transition border border-hacker-cyan/50"
        >
          Nova simulação
        </button>
        <button
          onClick={handleNewSimulation}
          className="flex-1 py-3 bg-hacker-green text-hacker-bg font-semibold rounded-lg hover:bg-hacker-green/90 transition"
        >
          Voltar ao menu
        </button>
      </div>
    </div>
  );
}

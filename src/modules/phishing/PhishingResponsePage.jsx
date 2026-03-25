import { useGameStore } from "../../store/gameStore";
import { usePhishingStore } from "../../store/phishingStore";
import { usePlayerStore } from "../../store/playerStore";
import { processInsistAttempt } from "./phishingSimulationEngine";
import { handlePhishingComplete } from "./phishingCompleteHandler";
import { TargetAttributeBar } from "./TargetAttributeBar";

export function PhishingResponsePage() {
  const result = usePhishingStore((s) => s.result);
  const target = usePhishingStore((s) => s.target);
  const approach = usePhishingStore((s) => s.approach);
  const targetProfile = usePhishingStore((s) => s.targetProfile);
  const outcome = usePhishingStore((s) => s.outcome);
  const targetResponse = usePhishingStore((s) => s.targetResponse);
  const round = usePhishingStore((s) => s.round);
  const setResult = usePhishingStore((s) => s.setResult);
  const setTargetProfile = usePhishingStore((s) => s.setTargetProfile);
  const setOutcome = usePhishingStore((s) => s.setOutcome);
  const setTargetResponse = usePhishingStore((s) => s.setTargetResponse);
  const setRound = usePhishingStore((s) => s.setRound);
  const setScreen = useGameStore((s) => s.setScreen);
  const setModule = useGameStore((s) => s.setModule);

  const isFinalOutcome = outcome && ['compromised', 'blocked', 'partial_success'].includes(outcome);
  const needsDecision = outcome === 'needs_decision';

  const memory = usePhishingStore((s) => s.memory) || [];
  const sessionSeed = usePhishingStore((s) => s.sessionSeed);
  const reputation = usePlayerStore((s) => s.getPhishingReputation?.()) ?? 50;
  const isRecovery = usePlayerStore((s) => s.getIsInRecoveryMode?.()) ?? false;

  const handleInsist = () => {
    const result2 = processInsistAttempt(target, approach, targetProfile, {
      previousScore: result?.score,
      checks: result?.checks,
      usedFromOSINT: false,
      memory,
      sessionSeed,
      reputation,
      isRecovery
    });
    setTargetProfile(result2.newProfile);
    setOutcome(result2.outcome);
    setTargetResponse(result2.targetResponse);
    setRound(2);
    setResult({ ...result, ...result2.evaluation });
    if (['compromised', 'blocked', 'partial_success'].includes(result2.outcome)) {
      handlePhishingComplete(
        { ...result2.evaluation, success: result2.outcome === 'compromised' },
        { target, approach, outcome: result2.outcome }
      );
      setScreen("phishing-result");
    }
  };

  const handleChangeApproach = () => {
    setScreen("phishing-approach");
    setRound(1);
  };

  const handleStop = () => {
    setOutcome("partial_success");
    handlePhishingComplete(
      result,
      { target, approach, outcome: "partial_success" }
    );
    setScreen("phishing-result");
  };

  const usedFromOSINT = usePhishingStore((s) => s.usedFromOSINT);

  const handleFinalContinue = () => {
    handlePhishingComplete(result, { target, approach, outcome, usedFromOSINT });
    setScreen("phishing-result");
  };

  if (!target || !result) {
    setScreen("phishing-target");
    return null;
  }

  const profile = targetProfile || { awareness: 50, curiosity: 50, stress: 30, trust: 40 };

  const getStateBadge = () => {
    if (profile.awareness >= 65) return { label: 'Desconfiado', cls: 'bg-hacker-red/20 text-hacker-red' };
    if (profile.trust >= 55) return { label: 'Engajado', cls: 'bg-amber-500/20 text-amber-400' };
    return { label: 'Neutro', cls: 'bg-gray-600/30 text-gray-400' };
  };
  const badge = getStateBadge();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => setScreen("phishing-message")}
          className="text-gray-500 hover:text-hacker-cyan text-sm mb-4 flex items-center gap-2"
        >
          ← Voltar
        </button>
        <h1 className="text-2xl font-bold text-hacker-green mb-2">
          Resposta do alvo
        </h1>
        <p className="text-gray-500">
          {target.name} — Round {round}
        </p>
      </div>

      <div className="p-6 rounded-lg border border-hacker-border bg-hacker-card mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className={`px-3 py-1 rounded text-sm font-semibold ${badge.cls}`}>
            {badge.label}
          </span>
          <span className="text-2xl font-bold text-hacker-cyan">{result?.score}/100</span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <TargetAttributeBar label="Consciência" value={profile.awareness} />
          <TargetAttributeBar label="Confiança" value={profile.trust} />
          <TargetAttributeBar label="Curiosidade" value={profile.curiosity} />
          <TargetAttributeBar label="Estresse" value={profile.stress} />
        </div>

        <div className="p-4 rounded bg-hacker-bg border border-hacker-border mb-6">
          <p className="text-sm text-gray-500 mb-2">Resposta de {target.name}:</p>
          <p className="text-gray-200 italic">"{targetResponse}"</p>
        </div>

        {isFinalOutcome && (
          <div className={`p-4 rounded mb-6 ${
            outcome === 'compromised' ? 'bg-hacker-green/20 border border-hacker-green/50' :
            outcome === 'blocked' ? 'bg-hacker-red/20 border border-hacker-red/50' :
            'bg-amber-500/10 border border-amber-500/30'
          }`}>
            <p className="font-semibold text-gray-200">
              {outcome === 'compromised' && '🎯 Alvo comprometido'}
              {outcome === 'blocked' && '🛡️ Ataque bloqueado'}
              {outcome === 'partial_success' && '⏸️ Sucesso parcial'}
            </p>
            <p className="text-sm text-gray-400 mt-1">
              {outcome === 'compromised' && 'A simulação foi bem-sucedida.'}
              {outcome === 'blocked' && 'O alvo identificou a tentativa.'}
              {outcome === 'partial_success' && 'Você interrompeu a abordagem.'}
            </p>
          </div>
        )}

        {needsDecision && (
          <div className="space-y-3">
            <p className="text-sm text-gray-500">Qual sua próxima ação?</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={handleInsist}
                className="py-3 px-4 rounded border border-hacker-cyan/50 bg-hacker-cyan/10 text-hacker-cyan font-semibold hover:bg-hacker-cyan/20 transition"
              >
                Insistir
              </button>
              <button
                onClick={handleChangeApproach}
                className="py-3 px-4 rounded border border-amber-500/50 bg-amber-500/10 text-amber-400 font-semibold hover:bg-amber-500/20 transition"
              >
                Mudar abordagem
              </button>
              <button
                onClick={handleStop}
                className="py-3 px-4 rounded border border-hacker-red/50 bg-hacker-red/10 text-hacker-red font-semibold hover:bg-hacker-red/20 transition"
              >
                Parar
              </button>
            </div>
          </div>
        )}

        {isFinalOutcome && (
          <button
            onClick={handleFinalContinue}
            className="w-full mt-4 py-3 bg-hacker-green text-hacker-bg font-semibold rounded-lg hover:bg-hacker-green/90 transition"
          >
            Ver resultado
          </button>
        )}
      </div>
    </div>
  );
}

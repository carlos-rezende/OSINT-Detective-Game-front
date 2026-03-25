import { useGameStore } from "../../store/gameStore";
import { usePhishingStore, PHISHING_TARGETS } from "../../store/phishingStore";
import { usePlayerStore } from "../../store/playerStore";
import { getTierNarrative, hasTierUnlocked } from "./reputationTiers";
import { TargetAttributeBar } from "./TargetAttributeBar";

export function PhishingTargetPage() {
  const setScreen = useGameStore((s) => s.setScreen);
  const setModule = useGameStore((s) => s.setModule);
  const setTarget = usePhishingStore((s) => s.setTarget);
  const reputation = usePlayerStore((s) => s.getPhishingReputation?.()) ?? 50;
  const tier = usePlayerStore((s) => s.getPhishingTier?.()) ?? { id: 'iniciante', label: 'Iniciante', icon: '🌱' };
  const isRecovery = usePlayerStore((s) => s.getIsInRecoveryMode?.()) ?? false;
  const narrative = getTierNarrative(tier.id);

  const handleSelect = (target) => {
    setTarget(target);
    setModule("phishing");
    setScreen("phishing-approach");
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <button
          onClick={() => {
            setModule(null);
            setScreen("home");
          }}
          className="text-gray-500 hover:text-hacker-cyan text-sm mb-4 flex items-center gap-2"
        >
          ← Voltar
        </button>
        <h1 className="text-3xl font-bold text-hacker-green mb-2 flex items-center gap-3">
          🎣 Phishing Simulator
        </h1>
        <p className="text-gray-500">
          Escolha um alvo fictício para sua simulação. Cada perfil tem diferentes
          pontos fracos.
        </p>
        <div className="mt-3 p-3 rounded-lg bg-hacker-bg/50 border border-hacker-border">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">{tier.icon}</span>
            <span className="font-semibold text-hacker-cyan">{tier.label}</span>
            <span className="text-gray-500 text-sm">({reputation}/100)</span>
            {isRecovery && (
              <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-400" title="Após 3 falhas seguidas, a dificuldade foi reduzida para você recuperar a confiança.">
                Modo recuperação
              </span>
            )}
          </div>
          {isRecovery && (
            <p className="text-xs text-amber-400/90 mb-1">
              Após 3 falhas consecutivas, os alvos estão mais tolerantes. Use essa chance para se recuperar.
            </p>
          )}
          <p className="text-sm text-gray-400 italic">"{narrative}"</p>
        </div>
      </div>

      <div className="grid gap-4">
        {PHISHING_TARGETS
          .filter((t) => hasTierUnlocked(tier.id, t.unlockAtTier))
          .map((target) => (
          <div
            key={target.id}
            onClick={() => handleSelect(target)}
            className="p-6 rounded-lg border border-hacker-border bg-hacker-card hover:border-hacker-cyan/50 cursor-pointer transition animate-screen-enter"
          >
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-semibold text-gray-200 mb-1">
                  {target.name}
                  {target.unlockAtTier && (
                    <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-hacker-green/20 text-hacker-green">
                      Caso especial
                    </span>
                  )}
                </h2>
                <span className="text-sm text-hacker-cyan">{target.role}</span>
              </div>
              <span className="text-2xl">👤</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {target.traits.map((t) => (
                <span
                  key={t}
                  className="text-xs px-2 py-1 rounded bg-hacker-bg text-gray-400"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-4 space-y-2">
              {target.personality && (
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-400">
                  {target.personality}
                </span>
              )}
              {target.profile && (
                <>
                  <div className="text-[10px] text-gray-500 uppercase tracking-wider">Estado inicial</div>
                  <div className="grid grid-cols-2 gap-2">
                    <TargetAttributeBar label="Consciência" value={target.profile.awareness} />
                    <TargetAttributeBar label="Confiança" value={target.profile.trust} />
                  </div>
                </>
              )}
              <div className="text-xs text-gray-500">
                Susceptível a: Urgência {Math.round(target.susceptibility.urgency * 100)}% |
                Autoridade {Math.round(target.susceptibility.authority * 100)}% |
                Curiosidade {Math.round(target.susceptibility.curiosity * 100)}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

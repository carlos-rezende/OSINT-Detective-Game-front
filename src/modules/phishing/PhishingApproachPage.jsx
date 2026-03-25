import { useGameStore } from "../../store/gameStore";
import { usePhishingStore, PHISHING_APPROACHES } from "../../store/phishingStore";

export function PhishingApproachPage() {
  const target = usePhishingStore((s) => s.target);
  const setApproach = usePhishingStore((s) => s.setApproach);
  const startSession = usePhishingStore((s) => s.startSession);
  const setScreen = useGameStore((s) => s.setScreen);
  const setModule = useGameStore((s) => s.setModule);

  const handleSelect = (approach) => {
    setApproach(approach);
    startSession(target, approach);
    setModule("phishing");
    setScreen("phishing-message");
  };

  if (!target) {
    setScreen("phishing-target");
    return null;
  }

  const getSusceptibility = (approachId) =>
    Math.round((target.susceptibility?.[approachId] ?? 0.5) * 100);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <button
          onClick={() => setScreen("phishing-target")}
          className="text-gray-500 hover:text-hacker-cyan text-sm mb-4 flex items-center gap-2"
        >
          ← Voltar
        </button>
        <h1 className="text-3xl font-bold text-hacker-green mb-2 flex items-center gap-3">
          Escolha a abordagem
        </h1>
        <p className="text-gray-500 mb-2">
          Alvo: <strong className="text-gray-300">{target.name}</strong> — {target.role}
        </p>
        <p className="text-gray-500 text-sm">
          Selecione a técnica de engenharia social para esta simulação.
        </p>
      </div>

      <div className="grid gap-4">
        {PHISHING_APPROACHES.map((approach) => {
          const susceptibility = getSusceptibility(approach.id);
          const isStrong = susceptibility >= 70;
          return (
            <div
              key={approach.id}
              onClick={() => handleSelect(approach)}
              className={`p-6 rounded-lg border cursor-pointer transition animate-screen-enter
                ${isStrong ? "border-hacker-green/50 bg-hacker-green/5" : "border-hacker-border bg-hacker-card"}
                hover:border-hacker-cyan/50
              `}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-semibold text-gray-200 mb-1">
                    {approach.name}
                  </h2>
                  <p className="text-sm text-gray-500">{approach.desc}</p>
                </div>
                <span
                  className={`text-sm font-bold px-2 py-1 rounded ${
                    isStrong ? "bg-hacker-green/20 text-hacker-green" : "bg-hacker-border text-gray-400"
                  }`}
                >
                  {susceptibility}% match
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

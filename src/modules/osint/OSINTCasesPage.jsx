import { useEffect, useState } from "react";
import { DailyMissionsCard } from "../../components/DailyMissionsCard";
import { useGameStore } from "../../store/gameStore";

export function OSINTCasesPage() {
  const [loadingSurprise, setLoadingSurprise] = useState(false);
  const [loadingLevel, setLoadingLevel] = useState(null);
  const cases = useGameStore((s) => s.cases);
  const dailyCase = useGameStore((s) => s.dailyCase);
  const completedCases = useGameStore((s) => s.completedCases);
  const fetchCases = useGameStore((s) => s.fetchCases);
  const fetchDailyCase = useGameStore((s) => s.fetchDailyCase);
  const fetchGeneratedCase = useGameStore((s) => s.fetchGeneratedCase);
  const startCase = useGameStore((s) => s.startCase);

  useEffect(() => {
    fetchCases();
    fetchDailyCase();
  }, [fetchCases, fetchDailyCase]);

  const addToast = useGameStore((s) => s.addToast);
  const handleSurpriseCase = async (level) => {
    setLoadingSurprise(true);
    setLoadingLevel(level);
    try {
      const caseData = await fetchGeneratedCase(level);
      if (caseData) {
        useGameStore.setState({ difficulty: level });
        startCase(caseData);
      } else {
        addToast(
          "Não foi possível gerar o caso. Verifique se a API está rodando (porta 3001).",
          "error"
        );
      }
    } finally {
      setLoadingSurprise(false);
      setLoadingLevel(null);
    }
  };

  const isUnlocked = (c) => {
    if (!c.unlockCondition) return true;
    return completedCases.includes(c.unlockCondition);
  };

  const CaseCard = ({ c, unlocked, isDaily = false }) => (
    <div
      className={`
        p-6 rounded-lg border transition animate-screen-enter
        ${unlocked ? "border-hacker-border bg-hacker-card hover:border-hacker-cyan/50" : "border-hacker-border/50 bg-hacker-bg/50 opacity-75"}
        ${isDaily ? "ring-2 ring-amber-500/50" : ""}
      `}
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex gap-3">
          {isDaily && (
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-500/20 text-amber-400">
              🔥 CASO DO DIA
            </span>
          )}
          <span
            className={`px-2 py-0.5 rounded text-xs font-semibold ${
              unlocked
                ? "bg-hacker-green/20 text-hacker-green"
                : "bg-gray-600/30 text-gray-500"
            }`}
          >
            {unlocked ? "DISPONÍVEL" : "BLOQUEADO"}
          </span>
          <span className="px-2 py-0.5 rounded text-xs bg-hacker-cyan/20 text-hacker-cyan">
            {c.difficulty}
          </span>
          {c.isPremium && (
            <span className="px-2 py-0.5 rounded text-xs bg-amber-500/20 text-amber-400 font-semibold">
              ⭐ Premium
            </span>
          )}
        </div>
      </div>
      <h2 className="text-xl font-semibold text-gray-200 mb-2">{c.name}</h2>
      <p className="text-gray-500 text-sm mb-4">{c.narrative}</p>
      <div className="flex flex-wrap gap-2 mb-4">
        {c.objectives?.slice(0, 3).map((o, i) => (
          <span
            key={i}
            className="text-xs px-2 py-1 rounded bg-hacker-bg text-gray-400"
          >
            {o.text.slice(0, 30)}...
          </span>
        ))}
      </div>
      <button
        onClick={() => startCase(c)}
        disabled={!unlocked}
        className={`
          px-6 py-2 rounded font-semibold transition
          ${unlocked ? "bg-hacker-green text-hacker-bg hover:bg-hacker-green/90" : "bg-gray-600 text-gray-400 cursor-not-allowed"}
        `}
      >
        {unlocked ? "Iniciar Investigação" : "Complete o caso anterior"}
      </button>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <button
          onClick={() => {
            useGameStore.getState().setScreen("home");
            useGameStore.getState().setModule(null);
          }}
          className="text-gray-500 hover:text-hacker-cyan text-sm mb-4 flex items-center gap-2"
        >
          ← Voltar ao menu
        </button>
        <h1 className="text-3xl font-bold text-hacker-green mb-2 flex items-center gap-3">
          <span className="animate-glitch">OSINT DETECTIVE</span>
        </h1>
        <p className="text-gray-500">
          Plataforma de treinamento em investigação de fontes abertas. Resolva
          casos e aprimore suas habilidades.
        </p>
      </div>

      {dailyCase?.case && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-amber-400 mb-4 flex items-center gap-2">
            🔥 Caso do Dia ({dailyCase.date})
          </h2>
          <CaseCard c={dailyCase.case} unlocked={true} isDaily={true} />
        </div>
      )}

      <div className="mb-8">
        <h2 className="text-lg font-semibold text-hacker-cyan mb-2 flex items-center gap-2">
          🎲 Caso Surpresa
        </h2>
        <p className="text-gray-500 text-sm mb-4">
          Desafie-se com um novo caso a qualquer momento. Escolha a dificuldade e comece agora.
        </p>
        <div className="p-6 rounded-lg border border-hacker-cyan/40 bg-hacker-card hover:border-hacker-cyan/60 transition animate-screen-enter">
          <div className="flex flex-wrap gap-3">
            {[
              { id: "easy", label: "Fácil", icon: "⭐", desc: "Para iniciantes" },
              { id: "medium", label: "Médio", icon: "⚡", desc: "Desafio equilibrado" },
              { id: "hard", label: "Difícil", icon: "🔥", desc: "Para experts" },
            ].map(({ id, label, icon, desc }) => {
              const isThisLoading = loadingSurprise && loadingLevel === id;
              const styles = {
                easy: "bg-hacker-green/20 text-hacker-green hover:bg-hacker-green/30 border-hacker-green/50",
                medium: "bg-hacker-cyan/20 text-hacker-cyan hover:bg-hacker-cyan/30 border-hacker-cyan/50",
                hard: "bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border-amber-500/50",
              };
              return (
                <button
                  key={id}
                  onClick={() => handleSurpriseCase(id)}
                  disabled={loadingSurprise}
                  className={`
                    flex-1 min-w-[120px] px-5 py-3 rounded-lg font-semibold border
                    transition disabled:opacity-50 disabled:cursor-not-allowed
                    flex flex-col items-center gap-1
                    ${styles[id]}
                  `}
                >
                  <span className="text-lg">{icon}</span>
                  <span>{isThisLoading ? "Gerando..." : label}</span>
                  <span className="text-xs opacity-80 font-normal">{desc}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex gap-6 flex-col lg:flex-row">
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-gray-400 mb-4">
            Todos os Casos
          </h2>
          <div className="grid gap-4">
            {cases.length === 0 && (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="p-6 rounded-lg border border-hacker-border bg-hacker-card animate-shimmer"
                  >
                    <div className="h-4 w-3/4 rounded bg-hacker-border/50 mb-3" />
                    <div className="h-3 w-full rounded bg-hacker-border/30 mb-2" />
                    <div className="h-3 w-1/2 rounded bg-hacker-border/30" />
                  </div>
                ))}
              </div>
            )}
            {cases
              .filter((c) => !dailyCase?.case || c.id !== dailyCase.case.id)
              .map((c) => (
                <CaseCard key={c.id} c={c} unlocked={isUnlocked(c)} />
              ))}
          </div>
        </div>
        <aside className="lg:w-64 shrink-0">
          <DailyMissionsCard />
        </aside>
      </div>
    </div>
  );
}

import { useGameStore } from "../store/gameStore";
import { GlobalMissionsCard } from "../components/GlobalMissionsCard";

const MODES = [
  {
    id: "osint",
    name: "OSINT Detective",
    icon: "🔍",
    description: "Investigue casos usando fontes abertas. Resolva mistérios e aprimore habilidades de investigação.",
    hoverClass: "hover:border-hacker-cyan/60 hover:bg-hacker-cyan/5",
  },
  {
    id: "phishing",
    name: "Phishing Simulator",
    icon: "🎣",
    description: "Simule ataques de phishing. Escolha alvos, abordagens e teste suas técnicas de engenharia social.",
    hoverClass: "hover:border-hacker-green/60 hover:bg-hacker-green/5",
  },
  {
    id: "story",
    name: "Modo História",
    icon: "📜",
    description: "Narrativa contínua com casos encadeados. Complete capítulos em ordem e ganhe bônus de XP.",
    hoverClass: "hover:border-amber-500/60 hover:bg-amber-500/5",
  },
];

export function HomePage() {
  const setScreen = useGameStore((s) => s.setScreen);
  const setModule = useGameStore((s) => s.setModule);

  const handleSelect = (mode) => {
    if (mode.id === "osint") {
      setModule("osint");
      setScreen("osint-cases");
    } else if (mode.id === "phishing") {
      setModule("phishing");
      setScreen("phishing-target");
    } else if (mode.id === "story") {
      setModule("story");
      setScreen("story-mode");
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-hacker-green mb-3 flex items-center gap-3 text-glow-green">
          <span className="animate-glitch">OSINT LAB</span>
        </h1>
        <p className="text-gray-500 text-lg mb-1">
          Plataforma multi-game de treinamento em segurança. Escolha um modo e
          comece a treinar.
        </p>
        <p className="text-xs text-gray-600">
          Dica: <kbd className="px-1.5 py-0.5 rounded bg-hacker-border text-hacker-cyan">1</kbd> OSINT · <kbd className="px-1.5 py-0.5 rounded bg-hacker-border text-hacker-cyan">2</kbd> Phishing · <kbd className="px-1.5 py-0.5 rounded bg-hacker-border text-hacker-cyan">3</kbd> História
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {MODES.map((mode) => (
          <div
            key={mode.id}
            onClick={() => handleSelect(mode)}
            className={`
              p-8 rounded-xl border-2 cursor-pointer transition-all duration-300
              animate-screen-enter
              border-hacker-border bg-hacker-card
              ${mode.hoverClass}
              hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(0,255,136,0.08)]
              active:scale-[0.99]
            `}
          >
            <div className="text-5xl mb-4">{mode.icon}</div>
            <h2 className="text-2xl font-bold text-gray-200 mb-3">
              {mode.name}
            </h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              {mode.description}
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-hacker-cyan">
              <span>Jogar</span>
              <span>→</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 max-w-md mx-auto">
        <GlobalMissionsCard />
      </div>

      <p className="mt-12 text-center text-gray-600 text-sm">
        XP, skills e conquistas são compartilhados entre todos os modos
      </p>
    </div>
  );
}

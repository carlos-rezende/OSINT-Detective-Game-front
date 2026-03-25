import { useState, useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import { useSessionStore } from '../store/sessionStore';
import { Confetti } from '../components/Confetti';

function formatShareText(caseName, time, score) {
  const m = Math.floor(time / 60);
  const s = time % 60;
  return `Resolvi "${caseName}" em ${m}m${s}s 🧠 Score: ${score}. Você consegue bater? #OSINTDetective`;
}

export function ResultPage() {
  const [choseToEnd, setChoseToEnd] = useState(false);
  const result = useGameStore((s) => s.result);
  const currentCase = useGameStore((s) => s.currentCase);
  const setScreen = useGameStore((s) => s.setScreen);
  const resetInvestigation = useGameStore((s) => s.resetInvestigation);
  const completedCases = useGameStore((s) => s.completedCases);
  const addCompletedCase = useGameStore((s) => s.addCompletedCase);
  const [shareFeedback, setShareFeedback] = useState(false);
  const dailyAdded = useRef(false);

  const dailyCase = useGameStore((s) => s.dailyCase);
  const isDailyCase = dailyCase?.case?.id === currentCase?.id;

  useEffect(() => {
    if (result && isDailyCase && !dailyAdded.current) {
      dailyAdded.current = true;
      const playerName = localStorage.getItem('osint_player') || 'Anônimo';
      useGameStore.getState().addToDailyLeaderboard({
        playerName,
        score: result.score,
        time: result.time
      });
    }
  }, [result, isDailyCase]);

  if (!result) return null;

  const { score, time, checks } = result;
  const m = Math.floor(time / 60);
  const s = time % 60;
  const allCorrect = Object.values(checks).every(Boolean);
  const discoveredData = useSessionStore((s) => s.discoveredData);
  const hasOSINTData = (discoveredData?.emails?.length || 0) + (discoveredData?.usernames?.length || 0) > 0;
  const isPremium = currentCase?.isPremium === true;

  const handleUseInPhishing = () => {
    useGameStore.getState().setModule('phishing');
    useGameStore.getState().setScreen('phishing-target');
  };

  const handleShare = () => {
    const text = formatShareText(currentCase?.name || 'Caso', time, score);
    navigator.clipboard?.writeText(text).then(() => setShareFeedback(true));
  };

  const handlePlayAgain = () => {
    if (currentCase && !completedCases.includes(currentCase.id)) {
      addCompletedCase(currentCase.id);
    }
    resetInvestigation();
    setScreen('home');
  };

  const getMessage = () => {
    if (score >= 90) return 'Excelente! Todas as evidências corretamente identificadas.';
    if (score >= 60) return 'Bom trabalho! A maioria das pistas foi corretamente associada.';
    return 'Continue praticando. A investigação OSINT exige atenção aos detalhes.';
  };

  const isPerfect = allCorrect && score >= 90;

  return (
    <div className="max-w-lg mx-auto">
      {isPerfect && <Confetti active={true} duration={2000} />}
      <div className="bg-hacker-card border border-hacker-border rounded-lg p-8 text-center">
        <span className="text-xs text-hacker-cyan font-semibold tracking-wider">
          RELATÓRIO FINAL
        </span>
        <h1 className="text-2xl font-bold text-gray-200 mt-2 mb-6">
          Investigação Concluída
        </h1>

        <div
          className={`
            w-28 h-28 mx-auto rounded-full flex flex-col items-center justify-center mb-6
            border-4 ${allCorrect ? 'border-hacker-green' : 'border-hacker-cyan'}
          `}
        >
          <span className="text-3xl font-bold text-hacker-green">{score}</span>
          <span className="text-sm text-gray-500">/100</span>
        </div>

        <p className="text-gray-500 mb-6">
          Tempo: {m}m {s}s
        </p>

        <div className="text-left bg-hacker-bg rounded-lg p-4 mb-6 border border-hacker-border">
          <h3 className="text-sm font-semibold text-hacker-cyan mb-3">
            Checklist
          </h3>
          {currentCase?.objectives?.map((o) => (
            <div
              key={o.id}
              className="flex items-center gap-3 py-2 text-gray-300"
            >
              <span
                className={
                  checks[o.id] ? 'text-hacker-green' : 'text-red-500'
                }
              >
                {checks[o.id] ? '✓' : '✗'}
              </span>
              <span>{o.text}</span>
            </div>
          ))}
        </div>

        <p className="text-gray-500 mb-6">{getMessage()}</p>

        <button
          onClick={handleShare}
          className="w-full py-3 mb-3 bg-hacker-cyan/20 border border-hacker-cyan text-hacker-cyan rounded font-semibold hover:bg-hacker-cyan/30 transition flex items-center justify-center gap-2"
        >
          📤 {shareFeedback ? 'Copiado!' : 'Compartilhar resultado'}
        </button>

        {hasOSINTData && !choseToEnd && (
          <div className="mb-4">
            {isPremium ? (
              <div className="p-4 rounded-lg border border-amber-500/40 bg-amber-500/5">
                <p className="text-sm text-gray-300 mb-3">
                  O que você decide fazer com as informações descobertas?
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleUseInPhishing}
                    className="flex-1 py-2.5 rounded font-semibold bg-hacker-green/20 text-hacker-green border border-hacker-green hover:bg-hacker-green/30 transition"
                  >
                    🎣 Simular phishing
                  </button>
                  <button
                    onClick={() => setChoseToEnd(true)}
                    className="flex-1 py-2.5 rounded font-semibold bg-hacker-bg text-gray-400 border border-hacker-border hover:border-gray-500 transition"
                  >
                    Encerrar por aqui
                  </button>
                </div>
              </div>
            ) : (
              <>
                <button
                  onClick={handleUseInPhishing}
                  className="w-full py-3 bg-hacker-green/20 border-2 border-hacker-green text-hacker-green rounded font-semibold hover:bg-hacker-green/30 hover:border-hacker-green transition flex items-center justify-center gap-2 ring-2 ring-hacker-green/30"
                  title="Use os emails e usernames descobertos na investigação para simular um ataque de phishing mais convincente"
                >
                  🎣 Usar dados no Phishing
                </button>
                <p className="text-xs text-hacker-green/70 mt-1.5 text-center">
                  Seus dados descobertos serão inseridos automaticamente na mensagem
                </p>
              </>
            )}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={() => setScreen('ranking')}
            className="flex-1 py-3 bg-hacker-card border border-hacker-border text-gray-300 rounded hover:border-hacker-cyan transition"
          >
            Ver Ranking
          </button>
          <button
            onClick={handlePlayAgain}
            className="flex-1 py-3 bg-hacker-green text-hacker-bg font-semibold rounded hover:bg-hacker-green/90 transition"
          >
            Nova Investigação
          </button>
        </div>
      </div>
    </div>
  );
}

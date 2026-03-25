import { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { usePlayerStore } from '../store/playerStore';

const STEPS = [
  {
    id: 'welcome',
    msg: 'Você é um investigador OSINT. Sua missão é descobrir informações ocultas em fontes públicas.',
    highlight: null
  },
  {
    id: 'google',
    msg: 'Comece buscando pelo nome do alvo no Google simulado.',
    highlight: 'source-google'
  },
  {
    id: 'sources',
    msg: 'Explore as fontes desbloqueadas: Instagram, GitHub, LeakDB. Cada uma revela pistas.',
    highlight: 'source-menu'
  },
  {
    id: 'clues',
    msg: 'As pistas coletadas aparecem no painel à direita. Use-as para preencher as respostas.',
    highlight: 'clue-panel'
  },
  {
    id: 'deduction',
    msg: 'Antes de enviar, valide suas deduções: confirme se as informações estão conectadas.',
    highlight: 'answer-panel'
  },
  {
    id: 'done',
    msg: 'Agora você está por conta própria. Boa investigação!',
    highlight: null
  }
];

export function OnboardingTour() {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const screen = useGameStore((s) => s.screen);
  const unlockedSources = useGameStore((s) => s.unlockedSources);
  const collectedClues = useGameStore((s) => s.collectedClues);
  const setOnboardingComplete = usePlayerStore((s) => s.setOnboardingComplete);

  const isFirstSession = !usePlayerStore((s) => s.hasCompletedOnboarding);
  const hasUsername = usePlayerStore((s) => s.username?.length > 0);

  useEffect(() => {
    if (!isFirstSession || !hasUsername) return;
    if (screen === 'investigation') {
      setVisible(true);
      setStep(0);
    }
  }, [isFirstSession, hasUsername, screen]);

  useEffect(() => {
    if (!visible) return;
    document.body.classList.remove('onboarding-highlight');
    const highlight = STEPS[step]?.highlight;
    if (highlight) {
      const el = document.querySelector(`[data-onboarding="${highlight}"]`);
      el?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      el?.classList?.add('ring-4', 'ring-hacker-cyan', 'ring-opacity-80', 'animate-pulse');
    }
    return () => {
      document.querySelectorAll('[data-onboarding]').forEach((el) => {
        el.classList.remove('ring-4', 'ring-hacker-cyan', 'ring-opacity-80', 'animate-pulse');
      });
    };
  }, [visible, step]);

  const handleNext = () => {
    if (step >= STEPS.length - 1) {
      setOnboardingComplete();
      setVisible(false);
      return;
    }
    setStep((s) => s + 1);
  };

  const handleSkip = () => {
    setOnboardingComplete();
    setVisible(false);
  };

  if (!visible) return null;

  const current = STEPS[step];

  return (
    <>
      <div className="fixed inset-0 bg-black/70 z-[100] animate-[fadeIn_0.3s_ease]" />
      <div className="fixed inset-0 z-[101] flex items-center justify-center p-6 pointer-events-none">
        <div className="pointer-events-auto max-w-md w-full bg-hacker-card border-2 border-hacker-cyan rounded-lg p-6 shadow-2xl">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs text-hacker-cyan font-semibold">
              TUTORIAL {step + 1}/{STEPS.length}
            </span>
            <button
              onClick={handleSkip}
              className="text-gray-500 hover:text-gray-300 text-sm"
            >
              Pular
            </button>
          </div>
          <p className="text-gray-200 mb-6">{current.msg}</p>
          <div className="flex gap-2">
            <button
              onClick={handleNext}
              className="flex-1 py-2 bg-hacker-cyan text-hacker-bg font-semibold rounded hover:bg-hacker-cyan/90 transition"
            >
              {step >= STEPS.length - 1 ? 'Começar!' : 'Próximo'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

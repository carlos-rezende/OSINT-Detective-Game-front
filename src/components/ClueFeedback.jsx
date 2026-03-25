import { useEffect, useState } from 'react';
import { playClueSound } from '../utils/sounds';
import { useGameStore } from '../store/gameStore';

const CLUE_LABELS = {
  username: 'Username identificado',
  email: 'Email encontrado',
  password: 'Senha localizada',
  apikey: 'API key descoberta',
  phone: 'Telefone identificado',
  location: 'Localização determinada',
  leak: 'Dados vazados catalogados'
};

export function ClueFeedback() {
  const toasts = useGameStore((s) => s.toasts);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const [recentClue, setRecentClue] = useState(null);

  useEffect(() => {
    const clueToast = toasts.find((t) => t.type === 'clue');
    if (clueToast && clueToast !== recentClue) {
      setRecentClue(clueToast);
      if (soundEnabled) playClueSound();
      const t = setTimeout(() => setRecentClue(null), 1500);
      return () => clearTimeout(t);
    }
  }, [toasts]);

  const displayToasts = toasts.filter((t) => t.type === 'clue');

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {displayToasts.map((t) => (
        <div
          key={t.id}
          className={`
            flex items-center gap-3 px-5 py-4 rounded-lg border-2 font-mono text-sm
            animate-[fadeIn_0.3s_ease] shadow-2xl
            ${recentClue?.id === t.id ? 'animate-[glowPulse_0.8s_ease]' : ''}
            bg-hacker-card border-hacker-green/80 text-hacker-green
            shadow-[0_0_30px_rgba(0,255,136,0.3)]
          `}
        >
          <span className="text-xl">✓</span>
          <div>
            <div className="font-bold">CLUE VERIFIED</div>
            <div className="text-xs opacity-90">{t.msg}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

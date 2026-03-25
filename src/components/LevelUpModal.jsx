import { useEffect } from 'react';
import { playClueSound } from '../utils/sounds';
import { useGameStore } from '../store/gameStore';
import { Confetti } from './Confetti';

export function LevelUpModal({ level, onClose }) {
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  useEffect(() => {
    if (soundEnabled) playClueSound();
  }, []);
  return (
    <div className="fixed inset-0 bg-black/80 z-[105] flex items-center justify-center p-6" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <Confetti active={true} duration={2500} />
      <div className="relative z-10 bg-hacker-card border-2 border-hacker-green rounded-lg p-8 max-w-sm w-full text-center shadow-2xl shadow-hacker-green/20">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-hacker-green mb-2">Level Up!</h2>
        <p className="text-3xl font-bold text-hacker-cyan mb-6">Nível {level}</p>
        <button
          onClick={onClose}
          className="w-full py-3 bg-hacker-green text-hacker-bg font-semibold rounded hover:bg-hacker-green/90"
        >
          Continuar
        </button>
      </div>
    </div>
  );
}

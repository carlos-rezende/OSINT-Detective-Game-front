import { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { Confetti } from './Confetti';

const MOMENT_CONFIG = {
  tier_up: { icon: '🎯', title: 'Nível subiu!', subtitle: 'Alvos agora te reconhecem.', className: 'from-hacker-cyan/30 to-hacker-green/30' },
  perfect_phishing: { icon: '🔥', title: 'Phishing perfeito!', subtitle: 'Mensagem impecável.', className: 'from-amber-500/30 to-hacker-green/30' },
  mission_complete: { icon: '🏆', title: 'Missão completa!', subtitle: 'Objetivo alcançado.', className: 'from-hacker-green/30 to-hacker-cyan/30' }
};

export function MomentCelebration() {
  const moment = useGameStore((s) => s.moment);
  const clearMoment = useGameStore((s) => s.clearMoment);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const [visible, setVisible] = useState(false);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (!moment) return;
    setVisible(true);
    setAnimating(true);
    if (soundEnabled) {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const play = () => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = 523;
          gain.gain.value = 0.08;
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.12);
        };
        (ctx.state === 'suspended' ? ctx.resume() : Promise.resolve()).then(play);
      } catch (_) {}
    }
    const t = setTimeout(() => {
      setAnimating(false);
      const t2 = setTimeout(() => {
        setVisible(false);
        clearMoment();
      }, 400);
      return () => clearTimeout(t2);
    }, 1200);
    return () => clearTimeout(t);
  }, [moment, clearMoment, soundEnabled]);

  const showConfetti = moment && ['tier_up', 'perfect_phishing'].includes(moment.type);

  if (!moment || !visible) return null;

  const config = MOMENT_CONFIG[moment.type] || MOMENT_CONFIG.tier_up;
  const custom = moment.custom || {};
  const icon = custom.icon ?? config.icon;
  const title = custom.title ?? config.title;
  const subtitle = custom.subtitle ?? config.subtitle;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
      aria-live="polite"
    >
      <div
        className={`px-8 py-6 rounded-2xl border-2 border-hacker-cyan/60 bg-gradient-to-r ${config.className} shadow-2xl shadow-hacker-cyan/20 ${
          animating ? 'animate-moment-pop' : 'animate-moment-fade'
        }`}
      >
        <div className="text-5xl mb-2 text-center animate-bounce-slow">{icon}</div>
        <div className="text-xl font-bold text-gray-100 text-center">{title}</div>
        <div className="text-sm text-gray-400 text-center">{subtitle}</div>
      </div>
    </div>
  );
}

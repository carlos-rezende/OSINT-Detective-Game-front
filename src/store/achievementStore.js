import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const ACHIEVEMENTS = [
  {
    id: 'first_investigation',
    title: 'Primeira Investigação',
    description: 'Complete sua primeira investigação',
    icon: '🎯',
    xpReward: 25
  },
  {
    id: 'no_errors',
    title: 'Sem Erros',
    description: 'Complete um caso sem errar nenhuma resposta',
    icon: '✨',
    xpReward: 50
  },
  {
    id: 'speedrunner',
    title: 'Speedrunner',
    description: 'Complete um caso em menos de 2 minutos',
    icon: '⚡',
    xpReward: 40
  },
  {
    id: 'detective_precise',
    title: 'Detetive Preciso',
    description: 'Acerte todas as respostas de 3 casos diferentes',
    icon: '🎖️',
    xpReward: 75
  },
  {
    id: 'clue_master',
    title: 'Mestre das Pistas',
    description: 'Encontre 10 pistas em uma única investigação',
    icon: '📌',
    xpReward: 30
  },
  {
    id: 'streak_5',
    title: 'Em Chamas',
    description: 'Mantenha um streak de 5 dias consecutivos',
    icon: '🔥',
    xpReward: 60
  },
  {
    id: 'daily_challenge',
    title: 'Desafio Diário',
    description: 'Complete o caso do dia',
    icon: '📅',
    xpReward: 35
  },
  {
    id: 'perfect_deduction',
    title: 'Dedução Perfeita',
    description: 'Passe pela validação de dedução corretamente',
    icon: '🧠',
    xpReward: 20
  },
  {
    id: 'first_phishing',
    title: 'Primeiro Phishing',
    description: 'Complete sua primeira simulação de phishing',
    icon: '🎣',
    xpReward: 20
  },
  {
    id: 'phishing_success',
    title: 'Phishing Eficaz',
    description: 'Crie uma mensagem de phishing que atinja o alvo',
    icon: '✅',
    xpReward: 30
  },
  {
    id: 'phishing_master',
    title: 'Mestre do Phishing',
    description: 'Inclua urgência, CTA e contexto na mesma mensagem',
    icon: '🏆',
    xpReward: 40
  }
];

export const useAchievementStore = create(
  persist(
    (set, get) => ({
      unlocked: [],

      unlock: (id, onUnlock) => {
        if (get().unlocked.includes(id)) return false;
        const achievement = ACHIEVEMENTS.find((a) => a.id === id);
        if (!achievement) return false;
        set((s) => ({ unlocked: [...s.unlocked, id] }));
        onUnlock?.(achievement);
        return true;
      },

      isUnlocked: (id) => get().unlocked.includes(id)
    }),
    { name: 'osint-achievements' }
  )
);

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const getToday = () => new Date().toISOString().slice(0, 10);

export const DAILY_MISSIONS = [
  {
    id: 'complete_no_errors',
    title: 'Investigação limpa',
    description: 'Complete um caso sem erros',
    xpReward: 30,
    check: (result) => result && Object.values(result.checks || {}).every(Boolean)
  },
  {
    id: 'find_3_clues',
    title: 'Caçador de pistas',
    description: 'Encontre 3 pistas corretas em uma investigação',
    xpReward: 15,
    check: (result, cluesCount) => cluesCount >= 3
  },
  {
    id: 'under_5_min',
    title: 'Contra o tempo',
    description: 'Complete em menos de 5 minutos',
    xpReward: 20,
    check: (result) => result && result.time < 300
  }
];

export const useDailyMissionsStore = create(
  persist(
    (set, get) => ({
      date: null,
      completed: [],
      progress: {},

      initDay: () => {
        const today = getToday();
        if (get().date !== today) {
          set({ date: today, completed: [], progress: {} });
        }
      },

      completeMission: (id, xpReward) => {
        const today = getToday();
        if (get().date !== today) get().initDay();
        if (get().completed.includes(id)) return 0;
        set((s) => ({ completed: [...s.completed, id] }));
        return xpReward;
      },

      checkMissions: (result, context = {}) => {
        const rewards = [];
        DAILY_MISSIONS.forEach((m) => {
          if (get().completed.includes(m.id)) return;
          const passed = m.check(result, context.cluesCount);
          if (passed) {
            const xp = get().completeMission(m.id, m.xpReward);
            if (xp) rewards.push({ mission: m, xp });
          }
        });
        return rewards;
      }
    }),
    { name: 'osint-daily-missions' }
  )
);

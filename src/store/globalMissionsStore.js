import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useSessionStore } from './sessionStore';
import { usePlayerStore } from './playerStore';

const getToday = () => new Date().toISOString().slice(0, 10);

export const GLOBAL_MISSIONS = [
  {
    id: 'discover_email_use_phishing',
    title: 'OSINT → Phishing',
    description: 'Descubra um email no OSINT e use em uma simulação de phishing',
    icon: '🎯',
    xpReward: 50,
    check: () => {
      const session = useSessionStore.getState();
      const phishing = usePlayerStore.getState().phishingHistory || [];
      const hasEmail = session.discoveredData?.emails?.length > 0;
      const usedPhishing = phishing.some((p) => p.usedFromOSINT);
      return hasEmail && usedPhishing;
    }
  },
  {
    id: 'osint_plus_phishing_success',
    title: 'Ataque completo',
    description: 'Complete um caso OSINT e ataque de phishing com sucesso',
    icon: '🔥',
    xpReward: 75,
    check: () => {
      const inv = usePlayerStore.getState().investigationHistory || [];
      const phish = usePlayerStore.getState().phishingHistory || [];
      return inv.length >= 1 && phish.some((p) => p.success);
    }
  },
  {
    id: 'full_access',
    title: 'Acesso completo',
    description: 'Descubra email, username e senha no OSINT e use no phishing',
    icon: '🔓',
    xpReward: 100,
    check: () => {
      const session = useSessionStore.getState();
      const dd = session.discoveredData || {};
      const hasAll = (dd.emails?.length > 0) && (dd.usernames?.length > 0) && (dd.passwords?.length > 0);
      const phish = usePlayerStore.getState().phishingHistory || [];
      const usedInPhishing = phish.some((p) => p.usedFromOSINT && p.success);
      return hasAll && usedInPhishing;
    }
  },
  {
    id: 'chained_case',
    title: 'Caso encadeado',
    description: 'Use dados de um caso OSINT em uma simulação de phishing com sucesso',
    icon: '🔗',
    xpReward: 60,
    check: () => {
      const phish = usePlayerStore.getState().phishingHistory || [];
      return phish.some((p) => p.usedFromOSINT && p.success);
    }
  }
];

export const useGlobalMissionsStore = create(
  persist(
    (set, get) => ({
      completed: [],

      completeMission: (id, xpReward) => {
        if (get().completed.includes(id)) return 0;
        set((s) => ({ completed: [...s.completed, id] }));
        return xpReward;
      },

      checkMissions: () => {
        const rewards = [];
        GLOBAL_MISSIONS.forEach((m) => {
          if (get().completed.includes(m.id)) return;
          const passed = m.check();
          if (passed) {
            const xp = get().completeMission(m.id, m.xpReward);
            if (xp) rewards.push({ mission: m, xp });
          }
        });
        return rewards;
      }
    }),
    { name: 'osint-global-missions' }
  )
);

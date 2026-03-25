import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const STORAGE_KEY = 'osint-streak';

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function getYesterday() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export const useStreakStore = create(
  persist(
    (set, get) => ({
      streak: 0,
      lastLoginDate: null,
      totalLogins: 0,

      recordLogin: () => {
        const today = getToday();
        const yesterday = getYesterday();
        const { lastLoginDate, streak, totalLogins } = get();

        let newStreak = streak;
        if (!lastLoginDate) {
          newStreak = 1;
        } else if (lastLoginDate === today) {
          return { streak: newStreak, bonus: 0, isNewDay: false };
        } else if (lastLoginDate === yesterday) {
          newStreak = streak + 1;
        } else {
          newStreak = 1;
        }

        set({
          lastLoginDate: today,
          streak: newStreak,
          totalLogins: totalLogins + 1
        });

        // Bônus XP por login diário
        const bonusXP = getLoginBonus(newStreak);
        return { streak: newStreak, bonus: bonusXP, isNewDay: true };
      },

      getStreak: () => get().streak,
      getLastLogin: () => get().lastLoginDate
    }),
    { name: STORAGE_KEY }
  )
);

function getLoginBonus(streak) {
  if (streak >= 7) return 25;
  if (streak >= 5) return 20;
  if (streak >= 3) return 15;
  if (streak >= 2) return 10;
  return 5; // dia 1
}

export { getLoginBonus };

import { useEffect } from 'react';
import { usePlayerStore } from '../store/playerStore';
import { useStreakStore } from '../store/streakStore';
import { useThemeStore } from '../store/themeStore';
import { applyTheme } from '../store/themeStore';
import { useDailyMissionsStore } from '../store/dailyMissionsStore';
import { useAchievementStore } from '../store/achievementStore';
import { useGameStore } from '../store/gameStore';

export function useAppInit() {
  useEffect(() => {
    applyTheme(useThemeStore.getState().theme);
    const stored = localStorage.getItem('osint_player');
    if (stored && !usePlayerStore.getState().username) {
      usePlayerStore.getState().setUsername(stored);
    }
    useDailyMissionsStore.getState().initDay();
    const { streak, bonus, isNewDay } = useStreakStore.getState().recordLogin();
    if (isNewDay && bonus > 0) {
      const { leveledUp, newLevel } = usePlayerStore.getState().addXP(bonus);
      useGameStore.getState().addToast(`🔥 +${bonus} XP (${streak} dias)`, 'success');
      if (leveledUp) useGameStore.getState().setLevelUpModal(newLevel);
    }
  }, []);
}

import { usePlayerStore } from '../store/playerStore';
import { useAchievementStore } from '../store/achievementStore';
import { useDailyMissionsStore } from '../store/dailyMissionsStore';
import { useStreakStore } from '../store/streakStore';
import { useGameStore } from '../store/gameStore';
import { useSessionStore } from '../store/sessionStore';
import { useGlobalMissionsStore } from '../store/globalMissionsStore';

const BASE_XP = 20;
const PERFECT_BONUS = 30;
const SPEED_BONUS = 25; // under 2 min

export function handleCaseComplete(result, caseData, context = {}) {
  const { score, time, checks } = result;
  const allCorrect = Object.values(checks || {}).every(Boolean);

  // Sincroniza pistas descobertas para uso no Phishing
  const collectedClues = context.collectedClues || useGameStore.getState().collectedClues;
  if (collectedClues?.length > 0) {
    useSessionStore.getState().syncFromClues(collectedClues, caseData);
  }

  let totalXP = BASE_XP;
  if (allCorrect) totalXP += PERFECT_BONUS;
  if (time < 120) totalXP += SPEED_BONUS;

  const { leveledUp, newLevel } = usePlayerStore.getState().addXPWithSkill(totalXP, 'osint');

  usePlayerStore.getState().addInvestigation({
    caseId: caseData?.id,
    caseName: caseData?.name,
    score,
    time,
    errors: context.submitErrors || 0,
    cluesCount: context.collectedCluesCount || 0,
    hintsUsed: context.hintsUsed || [],
    hintPenalty: context.hintPenalty || 0
  });

  const missionRewards = useDailyMissionsStore.getState().checkMissions(result, {
    cluesCount: context.collectedCluesCount
  });
  missionRewards.forEach(({ mission, xp }) => {
    usePlayerStore.getState().addXP(xp);
    useGameStore.getState().addToast(`📋 Missão: ${mission.title} +${xp} XP`, 'success');
  });

  const newlyUnlocked = [];
  if (usePlayerStore.getState().investigationHistory.length === 1) {
    useAchievementStore.getState().unlock('first_investigation', (a) => {
      usePlayerStore.getState().addXP(a.xpReward);
      newlyUnlocked.push(a);
    });
  }
  if (allCorrect) {
    useAchievementStore.getState().unlock('no_errors', (a) => {
      usePlayerStore.getState().addXP(a.xpReward);
      newlyUnlocked.push(a);
    });
  }
  if (time < 120) {
    useAchievementStore.getState().unlock('speedrunner', (a) => {
      usePlayerStore.getState().addXP(a.xpReward);
      newlyUnlocked.push(a);
    });
  }
  if (context.collectedCluesCount >= 10) {
    useAchievementStore.getState().unlock('clue_master', (a) => {
      usePlayerStore.getState().addXP(a.xpReward);
      newlyUnlocked.push(a);
    });
  }
  if (context.isDailyCase) {
    useAchievementStore.getState().unlock('daily_challenge', (a) => {
      usePlayerStore.getState().addXP(a.xpReward);
      newlyUnlocked.push(a);
    });
  }
  if (context.passedDeduction) {
    useAchievementStore.getState().unlock('perfect_deduction', (a) => {
      usePlayerStore.getState().addXP(a.xpReward);
      newlyUnlocked.push(a);
    });
  }

  const perfectCasesCount = usePlayerStore
    .getState()
    .investigationHistory.filter((h) => h.score >= 90).length;
  if (perfectCasesCount >= 3) {
    useAchievementStore.getState().unlock('detective_precise', (a) => {
      usePlayerStore.getState().addXP(a.xpReward);
      newlyUnlocked.push(a);
    });
  }

  const streak = useStreakStore?.getState?.()?.streak ?? 0;
  if (streak >= 5) {
    useAchievementStore.getState().unlock('streak_5', (a) => {
      usePlayerStore.getState().addXP(a.xpReward);
      newlyUnlocked.push(a);
    });
  }

  const globalRewards = useGlobalMissionsStore.getState().checkMissions();
  globalRewards.forEach(({ mission, xp }) => {
    usePlayerStore.getState().addXP(xp);
    useGameStore.getState().addToast(`🎯 Missão: ${mission.title} +${xp} XP`, 'success');
    useGameStore.getState().setMoment({ type: 'mission_complete', custom: { icon: mission.icon, title: mission.title, subtitle: `+${xp} XP` } });
    newlyUnlocked.push({ ...mission, xpReward: xp });
  });

  if (caseData?._storyChapterId && score >= 60) {
    usePlayerStore.getState().completeStoryChapter(caseData._storyChapterId);
    useGameStore.getState().addToast('📜 Capítulo do Modo História completado!', 'success');
  }

  return { totalXP, leveledUp, newLevel, newlyUnlocked };
}

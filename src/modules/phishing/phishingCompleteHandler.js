import { usePlayerStore } from '../../store/playerStore';
import { useAchievementStore } from '../../store/achievementStore';
import { useGameStore } from '../../store/gameStore';
import { useGlobalMissionsStore } from '../../store/globalMissionsStore';
import { getTierFromReputation, getTierUpMessage, TIER_XP_BONUS, isTierHigher } from './reputationTiers';

const BASE_XP = 10;
const COMPROMISED_XP = 40;
const PARTIAL_XP = 20;
const BLOCKED_XP = 5;
const HIGH_SCORE_BONUS = 15; // score >= 80
const MANIPULATION_BONUS = 10; // sucesso com decisão correta

export function handlePhishingComplete(evaluation, context = {}) {
  const { score, checks } = evaluation;
  const outcome = context.outcome || (evaluation.success ? 'compromised' : 'blocked');
  const success = outcome === 'compromised';

  const prevTier = usePlayerStore.getState().getPhishingTier?.();

  let totalXP = BASE_XP;
  if (outcome === 'compromised') totalXP = COMPROMISED_XP;
  else if (outcome === 'partial_success') totalXP = PARTIAL_XP;
  else if (outcome === 'blocked') totalXP = BLOCKED_XP;
  if (score >= 80 && success) totalXP += HIGH_SCORE_BONUS;
  if (context.usedFromOSINT && success) totalXP += MANIPULATION_BONUS;

  const wasFirstSession = (usePlayerStore.getState().phishingHistory?.length ?? 0) === 0;
  usePlayerStore.getState().addPhishingSession({
    targetId: context.target?.id,
    targetName: context.target?.name,
    approachId: context.approach?.id,
    score,
    success,
    outcome,
    usedFromOSINT: !!context.usedFromOSINT,
    checks: { ...checks }
  });

  const newTier = usePlayerStore.getState().getPhishingTier?.();
  const tierUp = newTier && prevTier && isTierHigher(newTier.id, prevTier.id);

  const tierBonus = (success && newTier) ? (TIER_XP_BONUS[newTier.id] ?? 0) : 0;
  const finalXP = totalXP + tierBonus;

  const { leveledUp, newLevel } = usePlayerStore.getState().addXPWithSkill(finalXP, 'phishing');

  useGameStore.getState().addToast(
    success ? `+${finalXP} XP — Simulação eficaz!` : `+${totalXP} XP`,
    success ? 'success' : 'info'
  );

  let momentToShow = null;
  if (tierUp && getTierUpMessage(newTier.id)) {
    useGameStore.getState().addToast(getTierUpMessage(newTier.id), 'success');
    momentToShow = { type: 'tier_up', custom: { icon: newTier.icon, title: `${newTier.label}!`, subtitle: getTierUpMessage(newTier.id) } };
  } else {
    const perfectPhishing = success && score >= 90 && checks?.hasUrgency && checks?.hasCTA && checks?.hasContext;
    if (perfectPhishing) momentToShow = { type: 'perfect_phishing' };
  }

  if (leveledUp) {
    useGameStore.getState().setLevelUpModal(newLevel);
  }

  // Conquistas phishing
  const newlyUnlocked = [];
  if (wasFirstSession) {
    useAchievementStore.getState().unlock('first_phishing', (a) => {
      usePlayerStore.getState().addXP(a.xpReward);
      newlyUnlocked.push(a);
    });
  }
  if (success) {
    useAchievementStore.getState().unlock('phishing_success', (a) => {
      usePlayerStore.getState().addXP(a.xpReward);
      newlyUnlocked.push(a);
    });
  }
  if (checks.hasUrgency && checks.hasCTA && checks.hasContext) {
    useAchievementStore.getState().unlock('phishing_master', (a) => {
      usePlayerStore.getState().addXP(a.xpReward);
      newlyUnlocked.push(a);
    });
  }

  newlyUnlocked.forEach((a) => {
    useGameStore.getState().addToast(`🏅 ${a.title} +${a.xpReward} XP`, 'success');
  });

  const globalRewards = useGlobalMissionsStore.getState().checkMissions();
  globalRewards.forEach(({ mission, xp }) => {
    usePlayerStore.getState().addXP(xp);
    useGameStore.getState().addToast(`🎯 Missão: ${mission.title} +${xp} XP`, 'success');
    if (!momentToShow) momentToShow = { type: 'mission_complete', custom: { icon: mission.icon, title: mission.title, subtitle: `+${xp} XP` } };
  });
  if (momentToShow) useGameStore.getState().setMoment(momentToShow);

  return { totalXP, leveledUp, newLevel, newlyUnlocked };
}

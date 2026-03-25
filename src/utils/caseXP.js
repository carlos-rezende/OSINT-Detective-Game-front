/**
 * Cálculo de XP para conclusão de caso (lógica pura para testes)
 */
const BASE_XP = 20;
const PERFECT_BONUS = 30;
const SPEED_BONUS = 25; // under 2 min

export function calculateCaseXP(result) {
  const { score, time, checks } = result;
  const allCorrect = Object.values(checks || {}).every(Boolean);

  let totalXP = BASE_XP;
  if (allCorrect) totalXP += PERFECT_BONUS;
  if (time < 120) totalXP += SPEED_BONUS;

  return totalXP;
}

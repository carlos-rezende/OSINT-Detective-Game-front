/**
 * Sistema de tiers de reputação - progressão imersiva e feedback narrativo
 * Tiers: Iniciante (0-30) → Intermediário (31-60) → Avançado (61-80) → Elite (81-100)
 */

export const REPUTATION_TIERS = [
  { id: 'iniciante', min: 0, max: 30, label: 'Iniciante', icon: '🌱', color: 'gray' },
  { id: 'intermediario', min: 31, max: 60, label: 'Intermediário', icon: '📈', color: 'cyan' },
  { id: 'avancado', min: 61, max: 80, label: 'Avançado', icon: '⚡', color: 'amber' },
  { id: 'elite', min: 81, max: 100, label: 'Elite', icon: '🏆', color: 'green' }
];

/** Modificador de dificuldade por tier: Elite = mais difícil, Iniciante = mais fácil */
const TIER_DIFFICULTY_MOD = {
  iniciante: -0.4,
  intermediario: -0.1,
  avancado: 0.2,
  elite: 0.5
};

/** Bônus de XP ao vencer em tier alto (recompensa por desafio) */
export const TIER_XP_BONUS = {
  iniciante: 0,
  intermediario: 2,
  avancado: 5,
  elite: 10
};

/** Mensagens narrativas por tier - substituem feedback técnico */
export const TIER_NARRATIVES = {
  iniciante: [
    'Alvos ainda não conhecem suas técnicas.',
    'Mercado local está despreparado.'
  ],
  intermediario: [
    'Alguns alvos começam a reconhecer padrões.',
    'Perfis corporativos mais atentos.'
  ],
  avancado: [
    'Alvos estão mais atentos às suas abordagens.',
    'Reputação precede você — expectativas altas.'
  ],
  elite: [
    'Alvos estão em alerta máximo.',
    'Perfis corporativos extremamente cautelosos.',
    'Sua reputação exige excelência absoluta.'
  ]
};

/** Mensagem quando sobe de tier */
export const TIER_UP_MESSAGES = {
  intermediario: '🎯 Alvos começam a te reconhecer. Dificuldade aumentou.',
  avancado: '⚡ Sua reputação cresceu. Casos mais complexos desbloqueados.',
  elite: '🏆 Status Elite alcançado. Recompensas aumentadas.'
};

/** Modificador de recuperação: jogador em recuperação = alvos mais tolerantes */
export const RECOVERY_MOD = { awarenessReduction: 8, trustBonus: 5, errorToleranceBonus: 0.1 };

export function getTierFromReputation(reputation) {
  const rep = Math.max(0, Math.min(100, Math.round(reputation)));
  const tier = REPUTATION_TIERS.find((t) => rep >= t.min && rep <= t.max);
  return tier || REPUTATION_TIERS[0];
}

export function getTierDifficultyMod(tierId) {
  return TIER_DIFFICULTY_MOD[tierId] ?? 0;
}

export function getTierNarrative(tierId, rng = () => Math.random()) {
  const arr = TIER_NARRATIVES[tierId] || TIER_NARRATIVES.iniciante;
  return arr[Math.floor(rng() * arr.length)];
}

export function getTierUpMessage(tierId) {
  return TIER_UP_MESSAGES[tierId] || null;
}

export function getEffectiveDifficultyMod(reputation, isRecovery = false) {
  const tier = getTierFromReputation(reputation);
  let mod = getTierDifficultyMod(tier.id);
  if (isRecovery) {
    mod -= 0.3;
  }
  return mod;
}

const TIER_ORDER = ['iniciante', 'intermediario', 'avancado', 'elite'];
export function getTierIndex(tierId) {
  const i = TIER_ORDER.indexOf(tierId);
  return i >= 0 ? i : 0;
}
export function isTierHigher(tierIdA, tierIdB) {
  return getTierIndex(tierIdA) > getTierIndex(tierIdB);
}
export function hasTierUnlocked(currentTierId, requiredTierId) {
  if (!requiredTierId) return true;
  return getTierIndex(currentTierId) >= getTierIndex(requiredTierId);
}

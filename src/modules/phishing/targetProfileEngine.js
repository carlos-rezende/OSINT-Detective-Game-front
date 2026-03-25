/**
 * Engine de perfil do alvo - personalidade, memória e evolução avançada
 * novo_estado = base + memória + personalidade + randomFactor
 * Dificuldade ajustada por tier de reputação e modo recuperação
 */

import { getEffectiveDifficultyMod } from './reputationTiers';

const ATTRIBUTE_DELTAS = {
  goodPhishing: { trust: 15, awareness: -5, stress: -5 },
  badPhishing: { trust: -20, awareness: 25, stress: 10 },
  neutralPhishing: { trust: 5, awareness: 5, stress: 0 }
};

const osintBonus = { trust: 10, awareness: -15 };

const PERSONALITY_MODS = {
  paranoid: { trustOffset: -15, awarenessOffset: 15, errorTolerance: 0.3 },
  impulsive: { trustOffset: 5, awarenessOffset: -10, errorTolerance: 0.8 },
  corporate: { trustOffset: 0, awarenessOffset: 5, errorTolerance: 0.5 },
  distracted: { trustOffset: 10, awarenessOffset: -15, errorTolerance: 0.7 }
};

export function createInitialProfile(target) {
  const base = target?.profile ?? {};
  const personality = target?.personality || 'corporate';
  const mods = PERSONALITY_MODS[personality] || PERSONALITY_MODS.corporate;
  return {
    awareness: clamp((base.awareness ?? 30) + (mods.awarenessOffset || 0)),
    curiosity: base.curiosity ?? 50,
    stress: base.stress ?? 20,
    trust: clamp((base.trust ?? 40) + (mods.trustOffset || 0)),
    personality,
    personalityMods: mods
  };
}

export function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function applyMemoryImpact(profile, memory = []) {
  const p = { ...profile };
  for (const entry of memory.slice(-10)) {
    const impact = entry.impact ?? 0;
    if (entry.type === 'suspicious' || entry.type === 'bad_message') {
      p.awareness = clamp((p.awareness ?? 50) + 10);
      p.trust = clamp((p.trust ?? 50) - 5);
    } else if (entry.type === 'trust_signal' || entry.type === 'good_message') {
      p.awareness = clamp((p.awareness ?? 50) - 5);
      p.trust = clamp((p.trust ?? 50) + 8);
    }
  }
  return p;
}

function applyRandomFactor(profile, rng, intensity = 0.08) {
  if (!rng) return profile;
  const p = { ...profile };
  const roll = rng();
  if (roll < intensity) p.trust = clamp(p.trust - 5 - Math.floor(roll * 10));
  else if (roll > 1 - intensity) p.trust = clamp(p.trust + 5 + Math.floor(roll * 5));
  return p;
}

export function getMemoryEvents(evaluation, context = {}) {
  const { score, checks } = evaluation;
  const events = [];
  if (score < 45 || !checks?.hasContext) {
    events.push({ type: 'suspicious', impact: 10 });
    events.push({ type: 'bad_message', impact: 1 });
  } else if (score >= 70 && checks?.hasCTA) {
    events.push({ type: 'trust_signal', impact: -5 });
    events.push({ type: 'good_message', impact: 1 });
  }
  if (context.usedFromOSINT && score >= 60) events.push({ type: 'trust_signal', impact: -3 });
  return events;
}

export function evolveProfile(profile, evaluation, context = {}) {
  const { score, checks } = evaluation;
  const usedFromOSINT = !!context.usedFromOSINT;
  const memory = context.memory || [];
  const rng = context.rng;
  const mods = profile.personalityMods || PERSONALITY_MODS.corporate;

  let deltas = { ...ATTRIBUTE_DELTAS.neutralPhishing };
  if (score >= 70 && checks?.hasCTA) deltas = { ...ATTRIBUTE_DELTAS.goodPhishing };
  else if (score < 45 || !checks?.hasContext) deltas = { ...ATTRIBUTE_DELTAS.badPhishing };

  if (usedFromOSINT) {
    Object.keys(osintBonus).forEach((k) => { deltas[k] = (deltas[k] || 0) + osintBonus[k]; });
  }

  let p = { ...profile };
  const tol = 1 / (mods.errorTolerance + 0.5);
  p.trust = clamp(p.trust + (deltas.trust || 0) * tol);
  p.awareness = clamp(p.awareness + (deltas.awareness || 0));
  p.stress = clamp(p.stress + (deltas.stress || 0));
  p.curiosity = clamp(p.curiosity + (deltas.curiosity ?? 0));

  p = applyMemoryImpact(p, memory);
  p = applyRandomFactor(p, rng);

  return p;
}

export function getOutcome(profile, evaluation, round = 1, rng = null, reputation = 50, isRecovery = false) {
  const { score } = evaluation;
  const { awareness, trust } = profile;
  const personality = profile.personality || 'corporate';

  let awThresh = 80, trThresh = 75;
  if (personality === 'paranoid') { awThresh = 65; trThresh = 85; }
  else if (personality === 'impulsive') { awThresh = 85; trThresh = 65; }
  else if (personality === 'distracted') { trThresh = 70; }

  /** Tier + recuperação: Elite = mais difícil; Iniciante/Recuperação = mais fácil */
  const tierMod = getEffectiveDifficultyMod(reputation, isRecovery);
  awThresh = Math.max(55, Math.min(95, awThresh - tierMod * 15));
  trThresh = Math.max(55, Math.min(95, trThresh + tierMod * 15));

  /** Modo recuperação: tolerância extra ao erro humano */
  if (isRecovery && rng) {
    if (rng() < 0.08 && score < 45) return 'compromised';
  }

  if (rng) {
    const humanErrorChance = 0.05;
    const humanCautionChance = 0.03;
    if (rng() < humanErrorChance && score < 40) return 'compromised';
    if (rng() < humanCautionChance && score >= 80) return 'blocked';
  }

  if (awareness >= awThresh) return 'blocked';
  if (trust >= trThresh && score >= 65) return 'compromised';
  if (trust >= 60 && score >= 70 && round >= 2) return 'compromised';
  if (trust >= 50 && awareness < 60) return 'needs_decision';
  if (round >= 2) return 'partial_success';
  return 'needs_decision';
}

export function getStateLabel(profile) {
  const { awareness, trust } = profile;
  if (awareness >= 70) return 'suspicious';
  if (trust >= 60) return 'engaged';
  return 'neutral';
}

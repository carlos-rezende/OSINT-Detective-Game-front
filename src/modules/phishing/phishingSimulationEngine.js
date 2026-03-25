/**
 * Orquestrador da simulação de phishing
 * Integra avaliação, memória, personalidade e fator aleatório (seed)
 */

import { evaluatePhishingMessage } from './phishingEvaluator';
import { createInitialProfile, evolveProfile, getOutcome, getStateLabel, getMemoryEvents } from './targetProfileEngine';
import { getTargetResponse, getNarrativeOutcome } from './targetResponseEngine';
import { createSeededRandom } from '../../utils/seededRandom';

export function processPhishingAttempt(target, approach, message, context = {}) {
  const evaluation = evaluatePhishingMessage(target, approach.id, message);
  const round = context.round ?? 1;
  const memory = context.memory || [];
  const sessionSeed = context.sessionSeed ?? Date.now();
  const rep = context.reputation ?? 50;
  const rng = createSeededRandom(sessionSeed + round * 1000 + (message?.length ?? 0) + rep);

  const previousProfile = context.targetProfile ?? createInitialProfile(target);
  const memoryEvents = getMemoryEvents(evaluation, {
    usedFromOSINT: context.usedFromOSINT,
    round
  });
  const newMemory = [...memory, ...memoryEvents];

  const newProfile = evolveProfile(previousProfile, evaluation, {
    usedFromOSINT: context.usedFromOSINT,
    memory: newMemory,
    rng
  });

  const isRecovery = context.isRecovery ?? false;
  const outcome = getOutcome(newProfile, evaluation, round, rng, rep, isRecovery);
  const stateLabel = getStateLabel(newProfile);

  const responseSeed = Math.floor(rng() * 1000) + (message?.length ?? 0);
  const targetResponse = getTargetResponse(newProfile, outcome, evaluation, responseSeed);

  return {
    evaluation,
    newProfile,
    outcome,
    stateLabel,
    targetResponse,
    round,
    memory: newMemory,
    narrative: getNarrativeOutcome(outcome, target?.name)
  };
}

export function processInsistAttempt(target, approach, previousProfile, context = {}) {
  const followUpEvaluation = {
    score: context.previousScore ?? 60,
    checks: context.checks ?? {}
  };
  const memory = context.memory || [];
  const sessionSeed = context.sessionSeed ?? Date.now();
  const rep = context.reputation ?? 50;
  const rng = createSeededRandom(sessionSeed + 2000 + rep);

  const stressedProfile = { ...previousProfile, stress: Math.min(100, previousProfile.stress + 15) };
  const newProfile = evolveProfile(stressedProfile, followUpEvaluation, {
    memory,
    rng
  });

  const isRecovery = context.isRecovery ?? false;
  const outcome = getOutcome(newProfile, followUpEvaluation, 2, rng, rep, isRecovery);
  const stateLabel = getStateLabel(newProfile);
  const responseSeed = Math.floor(rng() * 1000);
  const targetResponse = getTargetResponse(newProfile, outcome, followUpEvaluation, responseSeed);

  return {
    evaluation: followUpEvaluation,
    newProfile,
    outcome,
    stateLabel,
    targetResponse,
    round: 2,
    memory,
    narrative: getNarrativeOutcome(outcome, target?.name)
  };
}

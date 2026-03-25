/**
 * Central Event Engine - Desacopla lógica e facilita expansão
 * Usado por: ClueFeedback, gameStore, DeductionPanel, etc.
 */

const listeners = new Map();

export const EVENTS = {
  CLUE_FOUND: 'onClueFound',
  WRONG_ANSWER: 'onWrongAnswer',
  UNLOCK: 'onUnlock',
  DEDUCTION_VALIDATED: 'onDeductionValidated',
  SUBMISSION_BLOCKED: 'onSubmissionBlocked',
  CASE_STARTED: 'onCaseStarted',
  CASE_COMPLETED: 'onCaseCompleted',
  HINT_USED: 'onHintUsed',
  HINT_UNLOCKED: 'onHintUnlocked'
};

export function subscribe(event, handler) {
  if (!listeners.has(event)) listeners.set(event, new Set());
  listeners.get(event).add(handler);
  return () => listeners.get(event).delete(handler);
}

export function emit(event, payload = {}) {
  const handlers = listeners.get(event);
  if (!handlers) return;
  handlers.forEach((h) => {
    try {
      h(payload);
    } catch (e) {
      console.error(`EventEngine [${event}]:`, e);
    }
  });
}

export function resetEngine() {
  listeners.clear();
}

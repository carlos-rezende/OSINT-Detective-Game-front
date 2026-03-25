import { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { DeductionPanel } from './DeductionPanel';
import { playErrorSound } from '../utils/sounds';
import { emit, EVENTS } from '../engine/eventEngine';
import { usePlayerStore } from '../store/playerStore';
import { handleCaseComplete } from '../utils/caseCompleteHandler';

export function AnswerPanel() {
  const currentCase = useGameStore((s) => s.currentCase);
  const answers = useGameStore((s) => s.answers);
  const setAnswer = useGameStore((s) => s.setAnswer);
  const notes = useGameStore((s) => s.notes);
  const setNotes = useGameStore((s) => s.setNotes);
  const collectedClues = useGameStore((s) => s.collectedClues);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const [showDeduction, setShowDeduction] = useState(false);
  const [blockRemaining, setBlockRemaining] = useState(0);

  const submitErrors = useGameStore((s) => s.submitErrors);
  const submitBlockedUntil = useGameStore((s) => s.submitBlockedUntil);
  const getDifficultyConfig = useGameStore((s) => s.getDifficultyConfig);
  const addTimePenalty = useGameStore((s) => s.addTimePenalty);
  const blockSubmit = useGameStore((s) => s.blockSubmit);
  const addToast = useGameStore((s) => s.addToast);

  useEffect(() => {
    if (submitBlockedUntil <= 0) return;
    const check = () => {
      const left = Math.ceil((submitBlockedUntil - Date.now()) / 1000);
      setBlockRemaining(Math.max(0, left));
      if (left > 0) setTimeout(check, 1000);
    };
    check();
  }, [submitBlockedUntil]);

  if (!currentCase) return null;

  const objectives = currentCase.objectives || [];
  const config = getDifficultyConfig();
  const canSubmit = submitBlockedUntil <= Date.now() && submitErrors < config.maxAttempts;

  const performSubmit = (opts = {}) => {
    const store = useGameStore.getState();
    const correct = currentCase.answers || {};
    const normalize = (s) => (s || '').trim().toLowerCase();
    const hintPenalty = store.hintPenalty || 0;

    let score = 0;
    const checks = {};
    const CORRECT_PTS = 30;
    const ERROR_PENALTY = 10;

    for (const obj of objectives) {
      const key = obj.id;
      const userAnswer = answers[key] || '';
      const correctAnswer = correct[key];
      const ok = correctAnswer && normalize(userAnswer) === normalize(String(correctAnswer));
      checks[key] = ok;
      if (ok) score += CORRECT_PTS;
      else if (userAnswer && correctAnswer) score -= ERROR_PENALTY;
    }

    const allCorrect = Object.values(checks).every(Boolean);

    if (!allCorrect) {
      store.addTimePenalty(config.timePenalty);
      store.blockSubmit(config.blockSeconds);
      useGameStore.getState().incrementSubmitErrors();
      addToast('❌ Informação incorreta. +' + config.timePenalty + 's penalidade.', 'error');
      if (soundEnabled) playErrorSound();
      emit(EVENTS.WRONG_ANSWER, { checks });
      return;
    }

    const timeBonus = Math.max(0, Math.floor((600 - store.elapsedSeconds) / 15));
    score = Math.max(0, Math.min(100, score + timeBonus - hintPenalty));

    store.stopTimer();
    const result = {
      score,
      time: store.elapsedSeconds,
      checks,
      correctAnswers: correct
    };
    store.setResult(result);
    store.setScreen('result');

    const playerName = usePlayerStore.getState().username || localStorage.getItem('osint_player') || 'Anônimo';
    store.addToLocalLeaderboard(currentCase.id, { playerName, score, time: store.elapsedSeconds });
    store.addToGlobalLeaderboard(currentCase.id, { playerName, score, time: store.elapsedSeconds });
    store.submitScore(currentCase.id, playerName, score, store.elapsedSeconds);

    const isDailyCase = useGameStore.getState().dailyCase?.case?.id === currentCase.id;
    const { totalXP, leveledUp, newLevel, newlyUnlocked } = handleCaseComplete(result, currentCase, {
      submitErrors: store.submitErrors,
      collectedCluesCount: collectedClues.length,
      collectedClues,
      isDailyCase,
      passedDeduction: opts.passedDeduction,
      hintsUsed: store.hintsUsed,
      hintPenalty: store.hintPenalty
    });

    addToast(`+${totalXP} XP`, 'success');
    newlyUnlocked.forEach((a) => addToast(`🏆 ${a.title}! +${a.xpReward} XP`, 'success'));
    if (leveledUp) store.setLevelUpModal(newLevel);
  };

  const handleSubmitClick = () => {
    if (!canSubmit) return;

    const hasDeductionQuestions =
      collectedClues.some((c) => c.type === 'email') &&
      collectedClues.some((c) => c.type === 'username');

    if (hasDeductionQuestions && !showDeduction) {
      setShowDeduction(true);
    } else {
      performSubmit({ passedDeduction: false });
    }
  };

  const handleDeductionComplete = (valid) => {
    setShowDeduction(false);
    if (valid) {
      performSubmit({ passedDeduction: true });
    } else {
      addToast('❌ Dedução incorreta. Revise suas conexões.', 'error');
      if (soundEnabled) playErrorSound();
    }
  };

  const inputClass =
    'w-full px-3 py-2 bg-hacker-bg border border-hacker-border rounded text-gray-200 text-sm focus:border-hacker-cyan outline-none';

  return (
    <div className="bg-hacker-card border border-hacker-border rounded-lg p-4 space-y-4" data-onboarding="answer-panel">
      <h3 className="text-sm font-semibold text-hacker-cyan">
        RELATÓRIO DE EVIDÊNCIAS
      </h3>

      {showDeduction ? (
        <DeductionPanel onValidationComplete={handleDeductionComplete} />
      ) : (
        <>
          <div>
            <label className="text-xs text-gray-500 block mb-2">ANOTAÇÕES</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Registre descobertas..."
              rows={3}
              className={`${inputClass} resize-none`}
            />
          </div>

          <div>
            <label className="text-xs text-gray-500 block mb-2">RESPOSTAS</label>
            <div className="space-y-2">
              {objectives.map((obj) => (
                <div key={obj.id}>
                  <input
                    type="text"
                    value={answers[obj.id] || ''}
                    onChange={(e) => setAnswer(obj.id, e.target.value)}
                    placeholder={obj.text}
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-gray-500">
              Tentativas: {submitErrors}/{config.maxAttempts}
            </span>
            <button
              onClick={handleSubmitClick}
              disabled={!canSubmit}
              className={`
                flex-1 py-3 rounded font-semibold transition
                ${canSubmit
                  ? 'bg-hacker-green/20 border border-hacker-green text-hacker-green hover:bg-hacker-green/30'
                  : 'bg-gray-800 border border-gray-600 text-gray-500 cursor-not-allowed'}
              `}
            >
              {blockRemaining > 0
                ? `Aguarde ${blockRemaining}s`
                : submitErrors >= config.maxAttempts
                  ? 'Tentativas esgotadas'
                  : 'Validar e Submeter'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

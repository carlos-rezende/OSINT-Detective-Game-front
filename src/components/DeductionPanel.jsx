import { useState } from 'react';
import { useGameStore } from '../store/gameStore';

/**
 * Painel de Dedução - Valida conexões antes do envio final
 * Ex: "Esse email pertence a esse username?"
 */
export function DeductionPanel({ onValidationComplete }) {
  const currentCase = useGameStore((s) => s.currentCase);
  const collectedClues = useGameStore((s) => s.collectedClues);
  const answers = useGameStore((s) => s.answers);
  const [validations, setValidations] = useState({});
  const [step, setStep] = useState(0);

  if (!currentCase) return null;

  const objectives = currentCase.objectives || [];
  const correctAnswers = currentCase.answers || {};

  // Gerar perguntas de dedução baseadas no caso
  const getDeductionQuestions = () => {
    const questions = [];
    const emailClue = collectedClues.find((c) => c.type === 'email');
    const usernameClue = collectedClues.find((c) => c.type === 'username');

    if (emailClue && usernameClue) {
      questions.push({
        id: 'email-username',
        text: `O email "${answers.email || emailClue.value}" pertence ao username "${usernameClue.value}"?`,
        correct: true
      });
    }

    const leakClue = collectedClues.find((c) => c.type === 'leak' && c.valid);
    if (leakClue && answers.password) {
      questions.push({
        id: 'password-leak',
        text: `A senha informada corresponde aos dados vazados corretos?`,
        correct: true
      });
    }

    if (questions.length === 0) {
      return [{
        id: 'ready',
        text: 'Você coletou pistas suficientes? Confirme para prosseguir.',
        correct: true
      }];
    }

    return questions;
  };

  const questions = getDeductionQuestions();
  const currentQ = questions[step];
  const isLastStep = step >= questions.length - 1;

  const handleValidate = (answer) => {
    const newValidations = { ...validations, [currentQ.id]: answer };
    setValidations(newValidations);

    if (isLastStep) {
      const allCorrect = questions.every((q, i) => {
        const v = i === step ? answer : validations[q.id];
        return v === q.correct;
      });
      onValidationComplete(allCorrect);
    } else {
      setStep((s) => s + 1);
    }
  };

  if (questions.length === 0) {
    return (
      <div className="bg-hacker-card border border-hacker-border rounded-lg p-4">
        <h3 className="text-sm font-semibold text-hacker-cyan mb-2">
          DEDUÇÃO
        </h3>
        <p className="text-gray-500 text-sm">
          Colete mais pistas para validar conexões.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-hacker-card border-2 border-hacker-cyan/50 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">🧠</span>
        <h3 className="text-sm font-semibold text-hacker-cyan">
          VALIDAÇÃO DE DEDUÇÃO
        </h3>
        <span className="text-xs text-gray-500">
          {step + 1}/{questions.length}
        </span>
      </div>
      <p className="text-gray-300 text-sm mb-4">{currentQ.text}</p>
      <div className="flex gap-3">
        <button
          onClick={() => handleValidate(true)}
          className="flex-1 py-2 rounded border-2 border-hacker-green text-hacker-green font-semibold hover:bg-hacker-green/20 transition"
        >
          ✓ Sim
        </button>
        <button
          onClick={() => handleValidate(false)}
          className="flex-1 py-2 rounded border-2 border-red-500/70 text-red-400 font-semibold hover:bg-red-500/20 transition"
        >
          ✗ Não
        </button>
      </div>
      {Object.keys(validations).length > 0 && !isLastStep && (
        <div className="mt-3 flex gap-1">
          {questions.slice(0, step + 1).map((q, i) => (
            <span
              key={q.id}
              className={`w-2 h-2 rounded-full ${
                validations[q.id] === q.correct ? 'bg-hacker-green' : 'bg-red-500'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

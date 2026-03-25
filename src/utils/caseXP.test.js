import { describe, it, expect } from 'vitest';
import { calculateCaseXP } from './caseXP';

describe('calculateCaseXP', () => {
  it('retorna base XP (20) para caso incompleto', () => {
    const result = { score: 50, time: 300, checks: { email: false, password: false } };
    expect(calculateCaseXP(result)).toBe(20);
  });

  it('adiciona PERFECT_BONUS (+30) quando todas respostas corretas', () => {
    const result = { score: 100, time: 300, checks: { email: true, password: true, location: true } };
    expect(calculateCaseXP(result)).toBe(50);
  });

  it('adiciona SPEED_BONUS (+25) quando tempo < 2 min', () => {
    const result = { score: 80, time: 90, checks: { email: true, password: false } };
    expect(calculateCaseXP(result)).toBe(45);
  });

  it('adiciona ambos bonus para caso perfeito e rapido', () => {
    const result = { score: 100, time: 60, checks: { email: true, password: true } };
    expect(calculateCaseXP(result)).toBe(75);
  });

  it('trata checks vazios como allCorrect true', () => {
    const result = { score: 100, time: 60, checks: {} };
    expect(calculateCaseXP(result)).toBe(75);
  });
});

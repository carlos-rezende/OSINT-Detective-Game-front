import { describe, it, expect } from 'vitest';
import { getLevelFromXP, getXPProgress, xpForLevel } from './playerStore';

describe('playerStore helpers', () => {
  describe('getLevelFromXP', () => {
    it('retorna 1 para XP menor que 100', () => {
      expect(getLevelFromXP(0)).toBe(1);
      expect(getLevelFromXP(99)).toBe(1);
    });

    it('retorna 2 para XP maior ou igual 100', () => {
      expect(getLevelFromXP(100)).toBe(2);
      expect(getLevelFromXP(249)).toBe(2);
    });

    it('retorna 3 para XP maior ou igual 250', () => {
      expect(getLevelFromXP(250)).toBe(3);
    });

    it('retorna 10 para XP maior ou igual 3200', () => {
      expect(getLevelFromXP(3200)).toBe(10);
    });
  });

  describe('getXPProgress', () => {
    it('retorna level e progress validos', () => {
      const p = getXPProgress(50);
      expect(p.level).toBe(1);
      expect(p.progress).toBeGreaterThanOrEqual(0);
      expect(p.xpToNext).toBe(50);
    });
  });

  describe('xpForLevel', () => {
    it('retorna threshold correto para niveis', () => {
      expect(xpForLevel(1)).toBe(0);
      expect(xpForLevel(2)).toBe(100);
    });
  });
});

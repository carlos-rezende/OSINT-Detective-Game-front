import { describe, it, expect } from 'vitest';
import { STORY_CHAPTERS } from './storyChapters';

describe('STORY_CHAPTERS', () => {
  it('tem 7 capítulos', () => {
    expect(STORY_CHAPTERS).toHaveLength(7);
  });

  it('primeiro capítulo não tem previous', () => {
    const first = STORY_CHAPTERS[0];
    expect(first.id).toBe('ch1');
    expect(first.nextChapterId).toBe('ch2');
  });

  it('último capítulo tem nextChapterId null', () => {
    const last = STORY_CHAPTERS[STORY_CHAPTERS.length - 1];
    expect(last.nextChapterId).toBeNull();
  });

  it('cada capítulo tem casos válidos', () => {
    STORY_CHAPTERS.forEach((ch) => {
      expect(ch.cases).toBeDefined();
      expect(Array.isArray(ch.cases)).toBe(true);
      expect(ch.cases.length).toBeGreaterThan(0);
    });
  });

  it('contém novos casos freelancer e cto', () => {
    const caseIds = STORY_CHAPTERS.flatMap((ch) => ch.cases);
    expect(caseIds).toContain('freelancer-comprometido');
    expect(caseIds).toContain('cto-vazado');
  });

  it('chain de nextChapterId é válida', () => {
    const ids = new Set(STORY_CHAPTERS.map((c) => c.id));
    STORY_CHAPTERS.forEach((ch) => {
      if (ch.nextChapterId) {
        expect(ids.has(ch.nextChapterId)).toBe(true);
      }
    });
  });
});

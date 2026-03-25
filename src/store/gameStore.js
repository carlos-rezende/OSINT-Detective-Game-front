import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { emit, EVENTS } from '../engine/eventEngine';
import { HINT_PENALTIES, HINT_UNLOCK_RULES } from '../utils/hintConfig';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const DIFFICULTY_CONFIG = {
  easy: { maxAttempts: 5, timePenalty: 15, blockSeconds: 3 },
  medium: { maxAttempts: 3, timePenalty: 30, blockSeconds: 5 },
  hard: { maxAttempts: 2, timePenalty: 45, blockSeconds: 8 }
};

export const useGameStore = create(
  persist(
    (set, get) => ({
      // Screen & Module
      screen: 'home',
      currentModule: null,
      setScreen: (screen) => set({ screen }),
      setModule: (module) => set({ currentModule: module }),

      // Cases
      cases: [],
      completedCases: [],
      addCompletedCase: (id) =>
        set((s) =>
          s.completedCases.includes(id)
            ? s
            : { completedCases: [...s.completedCases, id] }
        ),
      currentCase: null,
      setCurrentCase: (c) => set({ currentCase: c }),
      fetchCases: async () => {
        try {
          const res = await fetch(`${API_URL}/cases`);
          const cases = await res.json();
          set({ cases });
          return cases;
        } catch (e) {
          console.warn('API offline, usando dados locais');
          try {
            const fallback = await import('../data/cases.json');
            set({ cases: fallback.default || [] });
            return fallback.default || [];
          } catch (e2) {
            set({ cases: [] });
          }
        }
      },
      dailyCase: null,
      fetchGeneratedCase: async (level = 'medium') => {
        try {
          const res = await fetch(`${API_URL}/generated-case?level=${level}`);
          const caseData = await res.json();
          return caseData;
        } catch (e) {
          console.warn('API offline, gerador não disponível');
          return null;
        }
      },
      fetchDailyCase: async () => {
        try {
          const res = await fetch(`${API_URL}/daily-case`);
          const { case: caseData, date } = await res.json();
          set({ dailyCase: { case: caseData, date } });
          return caseData;
        } catch (e) {
          try {
            const fallback = await import('../data/cases.json');
            const cases = fallback.default || [];
            const today = new Date().toISOString().slice(0, 10);
            const dayHash = today.split('-').reduce((a, b) => a + parseInt(b, 10), 0);
            const index = dayHash % cases.length;
            const caseData = cases[index];
            set({ dailyCase: { case: caseData, date: today } });
            return caseData;
          } catch (e2) {
            set({ dailyCase: null });
            return null;
          }
        }
      },

      // Progression
      unlockedSources: ['google'],
      discoveredClues: {},
      setDiscoveredClue: (key, value) =>
        set((s) => ({
          discoveredClues: { ...s.discoveredClues, [key]: value }
        })),
      unlockSource: (sourceId) =>
        set((s) =>
          s.unlockedSources.includes(sourceId)
            ? s
            : { unlockedSources: [...s.unlockedSources, sourceId] }
        ),

      // Clues collected (for panel)
      collectedClues: [],
      addClue: (clue) =>
        set((s) => {
          const exists = s.collectedClues.some((c) => c.id === clue.id);
          if (exists) return s;
          return {
            collectedClues: [...s.collectedClues, { ...clue, timestamp: Date.now() }]
          };
        }),

      // Timer
      timerStarted: false,
      elapsedSeconds: 0,
      startTimer: () => set({ timerStarted: true }),
      stopTimer: () => set({ timerStarted: false }),
      tickTimer: () => {
        set((s) => ({ elapsedSeconds: s.elapsedSeconds + 1 }));
        get().checkHintUnlocks();
      },

      // Answers & submission
      answers: {},
      setAnswer: (key, value) =>
        set((s) => ({ answers: { ...s.answers, [key]: value } })),

      // Submission errors & penalties
      submitErrors: 0,
      submitBlockedUntil: 0,
      difficulty: 'medium',
      addTimePenalty: (seconds) =>
        set((s) => ({ elapsedSeconds: s.elapsedSeconds + seconds })),
      blockSubmit: (seconds) =>
        set({ submitBlockedUntil: Date.now() + seconds * 1000 }),
      incrementSubmitErrors: () => {
        set((s) => ({ submitErrors: s.submitErrors + 1 }));
        get().checkHintUnlocks();
      },

      // Sound
      soundEnabled: true,
      setSoundEnabled: (v) => set({ soundEnabled: v }),

      // Notes
      notes: '',
      setNotes: (notes) => set({ notes }),

      // Hints
      hintsUnlocked: [],
      hintsUsed: [],
      hintPenalty: 0,
      checkHintUnlocks: () => {
        const { currentCase, elapsedSeconds, submitErrors, hintsUnlocked } = get();
        if (!currentCase?.hints?.length) return;
        const rules = HINT_UNLOCK_RULES;
        const newUnlocks = [...hintsUnlocked];
        let changed = false;
        for (const h of currentCase.hints) {
          const lvl = typeof h === 'object' ? h.level : h;
          if (newUnlocks.includes(lvl)) continue;
          const r = rules[lvl];
          if (!r) continue;
          const byTime = elapsedSeconds >= r.minSeconds;
          const byErrors = submitErrors >= r.minErrors;
          if (byTime || byErrors) {
            newUnlocks.push(lvl);
            newUnlocks.sort((a, b) => a - b);
            changed = true;
            emit(EVENTS.HINT_UNLOCKED, { level: lvl });
          }
        }
        if (changed) {
          set({ hintsUnlocked: newUnlocks });
          get().addToast('💡 Nova dica disponível', 'info');
        }
      },
      useHint: (level) => {
        const { hintsUnlocked, hintsUsed, hintPenalty } = get();
        if (!hintsUnlocked.includes(level) || hintsUsed.includes(level)) return;
        const penalty = HINT_PENALTIES[level] || 0;
        set({
          hintsUsed: [...hintsUsed, level],
          hintPenalty: hintPenalty + penalty
        });
        emit(EVENTS.HINT_USED, { level });
      },

      // Result
      result: null,
      setResult: (r) => set({ result: r }),
      levelUpModal: null,
      setLevelUpModal: (level) => set({ levelUpModal: level }),

      // Moments (celebrações especiais)
      moment: null,
      setMoment: (m) => set({ moment: m }),
      clearMoment: () => set({ moment: null }),

      // Toasts
      toasts: [],
      addToast: (msg, type = 'info') => {
        const id = Date.now();
        set((s) => ({
          toasts: [...s.toasts, { id, msg, type }]
        }));
        setTimeout(
          () =>
            set((s) => ({
              toasts: s.toasts.filter((t) => t.id !== id)
            })),
          3500
        );
      },

      // Leaderboard
      leaderboard: {},
      fetchLeaderboard: async (caseId) => {
        try {
          const res = await fetch(`${API_URL}/leaderboard/${caseId}`);
          const data = await res.json();
          set((s) => ({
            leaderboard: { ...s.leaderboard, [caseId]: data }
          }));
          return data;
        } catch (e) {
          return [];
        }
      },
      submitScore: async (caseId, playerName, score, time) => {
        try {
          await fetch(`${API_URL}/leaderboard`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ caseId, playerName, score, time })
          });
        } catch (e) {
          console.error(e);
        }
      },

      // Local leaderboard
      localLeaderboard: {},
      dailyLeaderboard: {},
      globalLeaderboard: {},
      addToLocalLeaderboard: (caseId, entry) => {
        set((s) => {
          const list = s.localLeaderboard[caseId] || [];
          const newList = [...list, entry].sort((a, b) => b.score - a.score).slice(0, 10);
          return {
            localLeaderboard: { ...s.localLeaderboard, [caseId]: newList }
          };
        });
      },
      addToDailyLeaderboard: (entry) => {
        const today = new Date().toISOString().slice(0, 10);
        set((s) => {
          const list = s.dailyLeaderboard[today] || [];
          const newList = [...list, entry].sort((a, b) => b.score - a.score).slice(0, 10);
          return {
            dailyLeaderboard: { ...s.dailyLeaderboard, [today]: newList }
          };
        });
      },
      addToGlobalLeaderboard: (caseId, entry) => {
        set((s) => {
          const list = s.globalLeaderboard[caseId] || [];
          const newList = [...list, entry].sort((a, b) => b.score - a.score).slice(0, 50);
          return {
            globalLeaderboard: { ...s.globalLeaderboard, [caseId]: newList }
          };
        });
      },
      fetchedGlobalRanking: null,
      fetchedGlobalRankingError: false,
      fetchGlobalRanking: async () => {
        try {
          const res = await fetch(`${API_URL}/leaderboard-global`);
          const data = await res.json();
          set({ fetchedGlobalRanking: data, fetchedGlobalRankingError: false });
          return data;
        } catch (e) {
          set({ fetchedGlobalRanking: [], fetchedGlobalRankingError: true });
          return [];
        }
      },

      // Reset investigation
      resetInvestigation: () =>
        set({
          currentCase: null,
          unlockedSources: ['google'],
          discoveredClues: {},
          collectedClues: [],
          timerStarted: false,
          elapsedSeconds: 0,
          answers: {},
          submitErrors: 0,
          submitBlockedUntil: 0,
          notes: '',
          result: null,
          hintsUnlocked: [],
          hintsUsed: [],
          hintPenalty: 0
        }),

      // Start case
      startCase: (caseData) =>
        set({
          currentCase: caseData,
          currentModule: 'osint',
          screen: 'briefing',
          unlockedSources: ['google'],
          discoveredClues: {},
          collectedClues: [],
          timerStarted: false,
          elapsedSeconds: 0,
          answers: {},
          submitErrors: 0,
          submitBlockedUntil: 0,
          notes: '',
          result: null,
          hintsUnlocked: [],
          hintsUsed: [],
          hintPenalty: 0
        }),

      // Start investigation
      startInvestigation: () =>
        set({ screen: 'investigation', timerStarted: true }),

      // Check unlock conditions
      checkUnlocks: (caseData) => {
        const { discoveredClues, unlockedSources } = get();
        const newUnlocks = [...unlockedSources];

        for (const source of caseData.sources || []) {
          if (!source.unlockCondition) continue;
          if (unlockedSources.includes(source.id)) continue;

          const cond = source.unlockCondition;
          if (cond === 'found_username' && discoveredClues.username) {
            newUnlocks.push(source.id);
          }
          if (cond === 'found_email' && discoveredClues.email) {
            newUnlocks.push(source.id);
          }
        }

        if (newUnlocks.length > unlockedSources.length) {
          set({ unlockedSources: newUnlocks });
          get().addToast('🔓 Novas fontes desbloqueadas!', 'success');
          emit(EVENTS.UNLOCK, { sources: newUnlocks.filter((x) => !unlockedSources.includes(x)) });
        }
      },

      getDifficultyConfig: () => DIFFICULTY_CONFIG[get().difficulty] || DIFFICULTY_CONFIG.medium
    }),
    {
      name: 'osint-detective',
      partialize: (s) => ({
        completedCases: s.completedCases,
        localLeaderboard: s.localLeaderboard,
        dailyLeaderboard: s.dailyLeaderboard,
        globalLeaderboard: s.globalLeaderboard,
        soundEnabled: s.soundEnabled,
        difficulty: s.difficulty
      })
    }
  )
);

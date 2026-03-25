import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getTierFromReputation } from '../modules/phishing/reputationTiers';
import { analyzePlayerStyle } from '../utils/playerStyleEngine';

// XP necessários para cada nível (acumulado)
const XP_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];

const AVATARS = [
  '🕵️', '👤', '🦊', '🐺', '🦉', '🦅', '🐱', '🦊',
  '🔍', '📡', '🛡️', '⚔️'
];

export function xpForLevel(level) {
  return XP_THRESHOLDS[level - 1] ?? XP_THRESHOLDS[XP_THRESHOLDS.length - 1] + (level - XP_THRESHOLDS.length) * 400;
}

export function getLevelFromXP(xp) {
  for (let i = XP_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= XP_THRESHOLDS[i]) return i + 1;
  }
  return 1;
}

export function getXPProgress(xp) {
  const level = getLevelFromXP(xp);
  const currentThreshold = XP_THRESHOLDS[level - 1] ?? 0;
  const nextThreshold = XP_THRESHOLDS[level] ?? currentThreshold + 400;
  const range = nextThreshold - currentThreshold;
  const progress = range > 0 ? Math.min(1, (xp - currentThreshold) / range) : 1;
  const xpToNext = Math.max(0, nextThreshold - xp);
  return { level, progress, xpToNext, currentThreshold, nextThreshold };
}

export const usePlayerStore = create(
  persist(
    (set, get) => ({
      username: '',
      avatar: '🕵️',
      level: 1,
      xp: 0,
      hasCompletedOnboarding: false,
      investigationHistory: [],
      phishingHistory: [],
      skills: { osint: 0, phishing: 0, analysis: 0 },
      storyProgress: {}, // { chapterId: { completed: true, bonusClaimed: true } }

      AVATARS,

      setUsername: (name) => set({ username: name.trim() }),
      setAvatar: (avatar) => set({ avatar }),
      setOnboardingComplete: () => set({ hasCompletedOnboarding: true }),

      addXP: (amount) => {
        const prevLevel = getLevelFromXP(get().xp);
        set((s) => ({ xp: s.xp + amount }));
        const newLevel = getLevelFromXP(get().xp);
        return { leveledUp: newLevel > prevLevel, newLevel };
      },

      addSkillXP: (skill, amount) => {
        const key = ['osint', 'phishing', 'analysis'].includes(skill) ? skill : 'analysis';
        set((s) => {
          const base = s.skills || { osint: 0, phishing: 0, analysis: 0 };
          return {
            skills: {
              ...base,
              [key]: (base[key] ?? 0) + amount
            }
          };
        });
      },

      addXPWithSkill: (amount, skill) => {
        get().addSkillXP(skill, amount);
        return get().addXP(amount);
      },

      addInvestigation: (entry) =>
        set((s) => ({
          investigationHistory: [
            { ...entry, date: new Date().toISOString() },
            ...s.investigationHistory
          ].slice(0, 50)
        })),

      addPhishingSession: (entry) =>
        set((s) => ({
          phishingHistory: [
            { ...entry, date: new Date().toISOString() },
            ...(s.phishingHistory || [])
          ].slice(0, 50)
        })),

      getBestScore: (caseId) => {
        const history = get().investigationHistory.filter((h) => h.caseId === caseId);
        return history.length ? Math.max(...history.map((h) => h.score)) : 0;
      },

      /** Reputação em phishing (0-100): sucessos aumentam, falhas diminuem. Afeta dificuldade futura. */
      getPhishingReputation: () => {
        const history = get().phishingHistory || [];
        const recent = history.slice(0, 10);
        if (recent.length === 0) return 50;
        const successes = recent.filter((h) => h.success).length;
        const failures = recent.filter((h) => h.outcome === 'blocked').length;
        const base = 50 + (successes - failures) * 5;
        return Math.max(0, Math.min(100, base));
      },

      /** Tier atual baseado na reputação */
      getPhishingTier: () => getTierFromReputation(get().getPhishingReputation?.() ?? 50),

      /** Falhas consecutivas (blocked) nas últimas sessões */
      getConsecutiveFailures: () => {
        const history = get().phishingHistory || [];
        let count = 0;
        for (const h of history) {
          if (h.outcome === 'blocked') count++;
          else break;
        }
        return count;
      },

      /** Modo recuperação: 3+ falhas consecutivas = dificuldade reduzida temporariamente */
      getIsInRecoveryMode: () => get().getConsecutiveFailures?.() >= 3,

      /** Estilo/título do jogador baseado em histórico */
      getPlayerStyle: () => analyzePlayerStyle(get()),

      /** Evolução da reputação (últimas N sessões) - ordem: mais antigo → mais recente */
      getReputationEvolution: (maxPoints = 10) => {
        const history = get().phishingHistory || [];
        const points = [];
        const start = Math.max(0, history.length - maxPoints);
        for (let i = history.length - 1; i >= start && points.length < maxPoints; i--) {
          const slice = history.slice(i);
          const s = slice.filter((h) => h.success).length;
          const f = slice.filter((h) => h.outcome === 'blocked').length;
          const rep = Math.max(0, Math.min(100, 50 + (s - f) * 5));
          points.push({ session: points.length, reputation: rep });
        }
        return points.length ? points : [{ session: 0, reputation: 50 }];
      },

      /** Skills atuais para gráfico de barras (evolução = comparação visual) */
      getSkillsForChart: () => {
        const skills = get().skills || { osint: 0, phishing: 0, analysis: 0 };
        const maxVal = Math.max(1, skills.osint || 0, skills.phishing || 0, skills.analysis || 0);
        return [
          { key: 'osint', label: 'OSINT', value: skills.osint || 0, max: maxVal },
          { key: 'phishing', label: 'Phishing', value: skills.phishing || 0, max: maxVal },
          { key: 'analysis', label: 'Análise', value: skills.analysis || 0, max: maxVal }
        ];
      },

      /** Estatísticas de performance para UI */
      getPhishingStats: () => {
        const history = get().phishingHistory || [];
        const recent = history.slice(0, 10);
        const all = history.slice(0, 30);
        const total = all.length;
        const successes = all.filter((h) => h.success).length;
        const successRate = total > 0 ? Math.round((successes / total) * 100) : 0;
        const recentSuccessRate = recent.length > 0
          ? Math.round((recent.filter((h) => h.success).length / recent.length) * 100)
          : null;
        const repNow = get().getPhishingReputation?.() ?? 50;
        const repBefore = (() => {
          if (history.length < 2) return repNow;
          const withoutLast = history.slice(1);
          const s = withoutLast.filter((h) => h.success).length;
          const f = withoutLast.filter((h) => h.outcome === 'blocked').length;
          const base = 50 + (s - f) * 5;
          return Math.max(0, Math.min(100, base));
        })();
        const trend = repNow > repBefore ? 'up' : repNow < repBefore ? 'down' : 'stable';
        return {
          successRate,
          recentSuccessRate,
          totalSessions: total,
          recentSessions: recent.length,
          reputation: repNow,
          trend,
          lastSessions: recent.slice(0, 5)
        };
      },

      isNewPlayer: () => !get().hasCompletedOnboarding && get().username === '',

      getStoryChapterStatus: (chapterId) => get().storyProgress?.[chapterId] ?? {},
      completeStoryChapter: (chapterId) =>
        set((s) => ({
          storyProgress: {
            ...s.storyProgress,
            [chapterId]: { ...(s.storyProgress?.[chapterId] ?? {}), completed: true }
          }
        })),
      claimStoryBonus: (chapterId) =>
        set((s) => ({
          storyProgress: {
            ...s.storyProgress,
            [chapterId]: { ...(s.storyProgress?.[chapterId] ?? {}), bonusClaimed: true }
          }
        })),
      canStartChapter: (chapterId, chapters) => {
        const idx = chapters.findIndex((c) => c.id === chapterId);
        if (idx <= 0) return true;
        const prev = chapters[idx - 1];
        return get().storyProgress?.[prev.id]?.completed;
      }
    }),
    { name: 'osint-player' }
  )
);

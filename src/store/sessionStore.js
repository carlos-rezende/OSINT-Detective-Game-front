import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Contexto compartilhado entre módulos (OSINT → Phishing)
 * Dados descobertos em investigações que podem ser usados em ataques simulados
 */
export const useSessionStore = create(
  persist(
    (set, get) => ({
      /** Alvo atual (do caso OSINT em andamento ou último completado) */
      currentTarget: {
        caseId: null,
        caseName: null,
        discoveredAt: null
      },

      /** Dados descobertos na sessão / investigação */
      discoveredData: {
        emails: [],
        usernames: [],
        passwords: []
      },

      /** ID do caso OSINT vinculado (para fluxo encadeado) */
      linkedCaseId: null,

      setCurrentTarget: (target) =>
        set({
          currentTarget: {
            ...target,
            discoveredAt: target?.discoveredAt ?? new Date().toISOString()
          }
        }),

      addDiscoveredData: (type, value, source = 'osint') => {
        const key = type === 'email' ? 'emails' : type === 'username' ? 'usernames' : 'passwords';
        if (!key || !['emails', 'usernames', 'passwords'].includes(key)) return;
        set((s) => {
          const arr = [...s.discoveredData[key]];
          const v = (value || '').trim();
          if (!v || arr.some((x) => (typeof x === 'string' ? x : x.value) === v)) return s;
          arr.push({ value: v, source, addedAt: Date.now() });
          return {
            discoveredData: { ...s.discoveredData, [key]: arr }
          };
        });
      },

      /** Sincroniza a partir das pistas coletadas do gameStore */
      syncFromClues: (collectedClues, caseData = null) => {
        if (!collectedClues?.length) return;
        const { discoveredData } = get();
        const updates = { emails: [...discoveredData.emails], usernames: [...discoveredData.usernames], passwords: [...discoveredData.passwords] };

        collectedClues.forEach((c) => {
          const val = typeof c.value === 'string' ? c.value : c.value?.value ?? '';
          if (!val) return;
          if (c.type === 'email') {
            if (!updates.emails.some((x) => (x.value ?? x) === val))
              updates.emails.push({ value: val, source: c.source || 'osint', addedAt: c.timestamp || Date.now() });
          } else if (c.type === 'username') {
            if (!updates.usernames.some((x) => (x.value ?? x) === val))
              updates.usernames.push({ value: val, source: c.source || 'osint', addedAt: c.timestamp || Date.now() });
          } else if (c.type === 'password' || c.type === 'leak') {
            const pw = typeof c.value === 'string' ? c.value.split(/[/|]/)[1]?.trim() : c.value?.password;
            if (pw && !updates.passwords.some((x) => (x.value ?? x) === pw))
              updates.passwords.push({ value: pw, source: c.source || 'osint', addedAt: c.timestamp || Date.now() });
          }
        });

        set((s) => ({
          discoveredData: updates,
          ...(caseData && {
            currentTarget: {
              caseId: caseData.id,
              caseName: caseData.name,
              discoveredAt: new Date().toISOString()
            }
          }),
          ...(caseData?.linkedCaseId && { linkedCaseId: caseData.linkedCaseId })
        }));
      },

      clearSession: () =>
        set({
          currentTarget: { caseId: null, caseName: null, discoveredAt: null },
          discoveredData: { emails: [], usernames: [], passwords: [] },
          linkedCaseId: null
        }),

      setLinkedCaseId: (id) => set({ linkedCaseId: id }),

      getPrimaryEmail: () => {
        const emails = get().discoveredData.emails;
        return emails.length ? (emails[0]?.value ?? emails[0]) : null;
      },
      getPrimaryUsername: () => {
        const usernames = get().discoveredData.usernames;
        return usernames.length ? (usernames[0]?.value ?? usernames[0]) : null;
      }
    }),
    { name: 'osint-session' }
  )
);

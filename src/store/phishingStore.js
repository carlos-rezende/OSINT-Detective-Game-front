import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Tipos de personalidade que alteram confiança, reação a urgência e tolerância a erro */
export const PERSONALITY_TYPES = ['paranoid', 'impulsive', 'corporate', 'distracted'];

/** Perfis fictícios - com personalidade e atributos dinâmicos */
export const PHISHING_TARGETS = [
  {
    id: 'maria_c',
    name: 'Maria Costa',
    role: 'Analista de RH',
    personality: 'distracted',
    traits: ['ocupada', 'usa email corporativo', 'preocupada com prazos'],
    susceptibility: { urgency: 0.8, authority: 0.6, curiosity: 0.5 },
    profile: { awareness: 35, curiosity: 45, stress: 25, trust: 35 }
  },
  {
    id: 'joao_s',
    name: 'João Silva',
    role: 'Desenvolvedor',
    personality: 'paranoid',
    traits: ['curioso', 'gosta de novidades tech', 'desconfiado'],
    susceptibility: { urgency: 0.4, authority: 0.5, curiosity: 0.9 },
    profile: { awareness: 55, curiosity: 70, stress: 15, trust: 30 }
  },
  {
    id: 'ana_p',
    name: 'Ana Pereira',
    role: 'Gerente Financeira',
    personality: 'corporate',
    traits: ['formal', 'respeita hierarquia', 'cautelosa'],
    susceptibility: { urgency: 0.6, authority: 0.9, curiosity: 0.4 },
    profile: { awareness: 45, curiosity: 35, stress: 30, trust: 40 }
  },
  {
    id: 'pedro_m',
    name: 'Pedro Martins',
    role: 'Product Manager',
    personality: 'impulsive',
    traits: ['apressado', 'multitarefa', 'reage a urgência'],
    susceptibility: { urgency: 0.9, authority: 0.5, curiosity: 0.6 },
    profile: { awareness: 30, curiosity: 55, stress: 40, trust: 45 }
  },
  {
    id: 'carlos_exec',
    name: 'Carlos Mendes',
    role: 'CFO',
    personality: 'corporate',
    unlockAtTier: 'avancado',
    traits: ['cauteloso', 'compliance', 'auditoria'],
    susceptibility: { urgency: 0.4, authority: 0.95, curiosity: 0.3 },
    profile: { awareness: 55, curiosity: 25, stress: 20, trust: 35 }
  },
  {
    id: 'rita_cto',
    name: 'Rita Oliveira',
    role: 'CTO',
    personality: 'paranoid',
    unlockAtTier: 'elite',
    traits: ['segurança first', 'zero trust', 'paranóica'],
    susceptibility: { urgency: 0.3, authority: 0.7, curiosity: 0.6 },
    profile: { awareness: 70, curiosity: 50, stress: 15, trust: 25 }
  }
];

/** Abordagens disponíveis */
export const PHISHING_APPROACHES = [
  { id: 'urgency', name: 'Urgência', desc: 'Criar pressão temporal', keywords: ['urgente', 'hoje', 'prazo', 'imediato', 'agora', 'última chance', '24h', 'expira'] },
  { id: 'authority', name: 'Autoridade', desc: 'Apelar a figura de poder', keywords: ['gerência', 'diretor', 'TI', 'suporte oficial', 'compliance', 'RH', 'CEO', 'administrador'] },
  { id: 'curiosity', name: 'Curiosidade', desc: 'Despertar interesse', keywords: ['descubra', 'novidade', 'exclusivo', 'ganhe', 'surpresa', 'segredo', 'reembolso', 'verificação'] }
];

export const usePhishingStore = create(
  persist(
    (set, get) => ({
      target: null,
      approach: null,
      message: '',
      result: null,
      /** Estado dinâmico do alvo durante a simulação */
      targetProfile: null,
      targetState: null,
      outcome: null,
      targetResponse: null,
      round: 1,
      messages: [],
      usedFromOSINT: false,
      memory: [],
      sessionSeed: null,

      setTarget: (target) => set({ target }),
      setApproach: (approach) => set({ approach }),
      setMessage: (message) => set({ message }),
      setResult: (result) => set({ result }),
      setTargetProfile: (p) => set({ targetProfile: p }),
      setTargetState: (s) => set({ targetState: s }),
      setOutcome: (o) => set({ outcome: o }),
      setTargetResponse: (r) => set({ targetResponse: r }),
      setRound: (r) => set({ round: r }),
      addMessage: (msg) => set((s) => ({ messages: [...(s.messages || []), msg] })),
      addMemory: (entry) => set((s) => ({ memory: [...(s.memory || []), entry].slice(-20) })),
      setMemory: (m) => set({ memory: m || [] }),
      setSessionSeed: (seed) => set({ sessionSeed: seed }),

      resetSession: () => set({
        target: null,
        approach: null,
        message: '',
        result: null,
        targetProfile: null,
        targetState: null,
        outcome: null,
        targetResponse: null,
        round: 1,
        messages: [],
        usedFromOSINT: false,
        memory: [],
        sessionSeed: null
      }),

      setUsedFromOSINT: (v) => set({ usedFromOSINT: !!v }),

      startSession: (target, approach) => set({
        target,
        approach,
        message: '',
        result: null,
        targetProfile: null,
        targetState: null,
        outcome: null,
        targetResponse: null,
        round: 1,
        messages: [],
        usedFromOSINT: false,
        memory: [],
        sessionSeed: Date.now()
      })
    }),
    { name: 'phishing-session', partialize: () => ({}) }
  )
);

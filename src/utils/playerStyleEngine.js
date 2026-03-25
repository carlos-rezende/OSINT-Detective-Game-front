/**
 * Análise de estilo do jogador baseada em histórico
 * Gera título automático: Especialista em Engenharia Social, Investigador Metódico, Operador Estratégico
 */

const PLAYER_TITLES = [
  {
    id: 'social_engineer',
    label: 'Especialista em Engenharia Social',
    icon: '🎭',
    desc: 'Excelente em phishing e manipulação',
    check: ({ phishingRate, osintUsage, speed }) =>
      phishingRate >= 60 && osintUsage >= 0.5
  },
  {
    id: 'methodical',
    label: 'Investigador Metódico',
    icon: '🔬',
    desc: 'Preciso, cuidadoso e consistente',
    check: ({ osintRate, speed, errorRate }) =>
      osintRate >= 70 && errorRate <= 0.2 && speed === 'moderate'
  },
  {
    id: 'strategic',
    label: 'Operador Estratégico',
    icon: '♟️',
    desc: 'Combina OSINT e phishing com maestria',
    check: ({ osintRate, phishingRate, osintUsage }) =>
      osintRate >= 50 && phishingRate >= 50 && osintUsage >= 0.3
  },
  {
    id: 'speedrunner',
    label: 'Executor Rápido',
    icon: '⚡',
    desc: 'Resolve casos com agilidade',
    check: ({ speed, osintRate }) =>
      speed === 'fast' && osintRate >= 50
  },
  {
    id: 'analyst',
    label: 'Analista Dedutivo',
    icon: '🧩',
    desc: 'Focado em investigação e conexões',
    check: ({ osintRate, phishingCount }) =>
      osintRate >= 60 && phishingCount < 3
  },
  {
    id: 'infiltrator',
    label: 'Infiltrator',
    icon: '🕵️',
    desc: 'Domina ataques encadeados',
    check: ({ osintUsage, phishingRate, chainedSuccess }) =>
      osintUsage >= 0.6 && phishingRate >= 40 && chainedSuccess
  },
  {
    id: 'recruit',
    label: 'Recruta',
    icon: '🌱',
    desc: 'Em evolução constante',
    check: () => true
  }
];

export function analyzePlayerStyle(state) {
  const inv = state.investigationHistory || [];
  const phish = state.phishingHistory || [];
  const skills = state.skills || { osint: 0, phishing: 0, analysis: 0 };

  const totalPhish = phish.length;
  const phishingSuccesses = phish.filter((h) => h.success).length;
  const phishingRate = totalPhish > 0 ? Math.round((phishingSuccesses / totalPhish) * 100) : 0;

  const totalOSINT = inv.length;
  const osintSuccesses = inv.filter((h) => (h.score ?? 0) >= 60).length;
  const osintRate = totalOSINT > 0 ? Math.round((osintSuccesses / totalOSINT) * 100) : 0;

  const osintUsedInPhish = phish.filter((h) => h.usedFromOSINT).length;
  const osintUsage = totalPhish > 0 ? osintUsedInPhish / totalPhish : 0;

  const avgTime = inv.length > 0
    ? inv.reduce((s, h) => s + (h.time ?? 0), 0) / inv.length
    : 0;
  const speed = avgTime < 120 ? 'fast' : avgTime < 300 ? 'moderate' : 'slow';

  const totalAttempts = inv.length + phish.length;
  const blockedCount = phish.filter((h) => h.outcome === 'blocked').length;
  const errorRate = totalAttempts > 0 ? (blockedCount + (inv.length - osintSuccesses)) / totalAttempts : 0;

  const chainedSuccess = phish.some((h) => h.usedFromOSINT && h.success);

  const metrics = {
    phishingRate,
    osintRate,
    osintUsage,
    speed,
    errorRate,
    phishingCount: totalPhish,
    osintCount: totalOSINT,
    chainedSuccess
  };

  for (let i = 0; i < PLAYER_TITLES.length - 1; i++) {
    const t = PLAYER_TITLES[i];
    if (t.check(metrics)) return { ...t, metrics };
  }
  return { ...PLAYER_TITLES[PLAYER_TITLES.length - 1], metrics };
}

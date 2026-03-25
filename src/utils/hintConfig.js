/**
 * Configuração de dicas por dificuldade e geração para casos dinâmicos
 */

export const HINT_PENALTIES = { 1: 5, 2: 10, 3: 15 };

export const HINT_UNLOCK_RULES = {
  1: { minSeconds: 30, minErrors: 0 },
  2: { minSeconds: 60, minErrors: 1 },
  3: { minSeconds: 90, minErrors: 2 }
};

export const HINT_TYPES = {
  behavioral: 'Comportamento do alvo',
  contextual: 'Onde procurar',
  'anti-fake': 'Evitar pistas falsas'
};

// Dicas por tipo para casos gerados (baseadas em fontes disponíveis)
const GENERATED_HINTS = {
  github: [
    { level: 1, type: 'behavioral', text: 'Desenvolvedores costumam reutilizar usernames em várias plataformas.' },
    { level: 2, type: 'contextual', text: 'Repositórios e commits podem conter dados sensíveis em comentários ou diffs.' },
    { level: 3, type: 'anti-fake', text: 'Nem todo código exposto é de produção. Confira o contexto.' }
  ],
  instagram: [
    { level: 1, type: 'behavioral', text: 'Biografias e posts revelam informações sobre localização e identidade.' },
    { level: 2, type: 'contextual', text: 'Perfis profissionais costumam vincular email ou outras redes.' },
    { level: 3, type: 'anti-fake', text: 'Perfis falsos tendem a ter padrões diferentes dos oficiais.' }
  ],
  leakdb: [
    { level: 1, type: 'behavioral', text: 'Credenciais vazadas frequentemente vêm de múltiplas fontes.' },
    { level: 2, type: 'contextual', text: 'Compare datas e origens dos vazamentos para validar.' },
    { level: 3, type: 'anti-fake', text: 'Nem todo vazamento contém dados válidos. Há pistas falsas.' }
  ],
  google: [
    { level: 1, type: 'behavioral', text: 'Usuários costumam reutilizar usernames entre plataformas.' },
    { level: 2, type: 'contextual', text: 'Resultados de busca revelam perfis, empresas e localização.' },
    { level: 3, type: 'anti-fake', text: 'Nem todos os resultados são relevantes. Foque em fontes oficiais.' }
  ]
};

// Ajuste por dificuldade: easy = mais direto, hard = mais sutil
const DIFFICULTY_MODIFIERS = {
  easy: { prefix: '' },
  medium: { prefix: 'Considere: ' },
  hard: { prefix: 'Uma pista: ' }
};

/**
 * Gera hints para casos dinâmicos baseado nas fontes
 */
export function generateHintsForCase(sources, difficulty = 'medium') {
  const hintMap = new Map();
  const sourceIds = (sources || []).map((s) => s.id);

  for (const sourceId of sourceIds) {
    const hints = GENERATED_HINTS[sourceId];
    if (!hints) continue;
    for (const h of hints) {
      if (!hintMap.has(h.level)) {
        const mod = DIFFICULTY_MODIFIERS[difficulty] || DIFFICULTY_MODIFIERS.medium;
        hintMap.set(h.level, {
          level: h.level,
          text: mod.prefix + h.text,
          type: h.type
        });
      }
    }
  }

  const levels = [1, 2, 3];
  return levels
    .filter((l) => hintMap.has(l))
    .map((l) => hintMap.get(l))
    .sort((a, b) => a.level - b.level);
}

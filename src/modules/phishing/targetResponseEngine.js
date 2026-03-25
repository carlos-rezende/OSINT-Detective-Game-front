/**
 * Engine de resposta do alvo - templates com variação por personalidade e contexto
 */

const BY_STATE = {
  suspicious: [
    'Isso parece suspeito. Qual é a fonte oficial dessa informação?',
    'Não costumo clicar em links de emails. Pode me enviar de outro jeito?',
    'Recebi vários emails similares esta semana. Como sei que isso é legítimo?',
    'Vou verificar diretamente com o suporte antes de qualquer ação.',
    'Parece phishing. Já reportei para o time de segurança.',
    'De qual departamento isso foi enviado? Preciso confirmar.'
  ],
  engaged: [
    'Pode me explicar melhor o que preciso fazer?',
    'Entendi. Qual é o prazo exato para resolver isso?',
    'Onde posso acessar o link para verificar?',
    'Preciso de mais detalhes antes de prosseguir.',
    'Obrigado pelo aviso. Como devo proceder exatamente?',
    'Estou no trabalho agora, pode ser rápido?'
  ],
  neutral: [
    'Não reconheço essa solicitação. De qual departamento veio?',
    'Preciso confirmar com meu gestor antes de agir.',
    'Recebi o email. Qual o próximo passo?',
    'Pode enviar mais informações sobre o assunto?',
    'Vou analisar e retorno em breve.',
    'Estou em reunião, posso responder mais tarde?'
  ]
};

const BY_PERSONALITY = {
  paranoid: [
    'Não clico em nada sem verificar a origem.',
    'Já vi isso antes. Qual o ticket de suporte?',
    'Vou falar com TI primeiro.'
  ],
  impulsive: [
    'Pode mandar o link de novo? Deletei sem querer.',
    'Qual era mesmo o prazo? Estou atrasado.',
    'Responde rápido que tenho reunião.'
  ],
  corporate: [
    'Preciso do número do chamado para registrar.',
    'Pode enviar pelo canal oficial da empresa?',
    'Qual o protocolo de atendimento?'
  ],
  distracted: [
    'Desculpa, qual era o assunto? Recebi muitos emails.',
    'Pode repetir? Não achei o email.',
    'Estou no meio de uma entrega, pode esperar um pouco?'
  ]
};

const COMPROMISED = [
  'Acessei o link. O que mais preciso fazer?',
  'Já preenchi os dados. Está correto assim?',
  'Concluído. Agradeço o suporte rápido.',
  'Feito. Demorou pra carregar mas deu certo.'
];

const BLOCKED = [
  'Bloqueei e reportei esse email. Não tente novamente.',
  'Contato com TI acionado. Esta conversa termina aqui.',
  'Identifiquei como fraude. Adeus.',
  'Reportado. Próxima vez que tentar vai ser pior.'
];

function getStateFromProfile(profile) {
  const { awareness, trust } = profile;
  if (awareness >= 65) return 'suspicious';
  if (trust >= 55) return 'engaged';
  return 'neutral';
}

function pickWithSeed(arr, seed) {
  const idx = Math.abs(seed) % arr.length;
  return arr[idx];
}

/** Combina resposta base com variação de personalidade */
function blendWithPersonality(baseResponse, personality, seed) {
  const extra = BY_PERSONALITY[personality];
  if (!extra || seed % 3 !== 0) return baseResponse;
  return pickWithSeed(extra, seed + 1);
}

export function getTargetResponse(profile, outcome, evaluation, variation = 0) {
  const state = getStateFromProfile(profile);
  const personality = profile?.personality || 'corporate';
  const score = evaluation?.score ?? 50;

  if (outcome === 'compromised') {
    return pickWithSeed(COMPROMISED, variation);
  }
  if (outcome === 'blocked') {
    return pickWithSeed(BLOCKED, variation);
  }

  const stateResponses = BY_STATE[state] || BY_STATE.neutral;
  const base = pickWithSeed(stateResponses, variation);
  return blendWithPersonality(base, personality, variation);
}

export function getNarrativeOutcome(outcome, targetName) {
  const narratives = {
    compromised: {
      title: 'Alvo comprometido',
      description: `${targetName} tomou a ação desejada. A simulação foi bem-sucedida.`,
      icon: '🎯'
    },
    blocked: {
      title: 'Ataque bloqueado',
      description: `${targetName} identificou a tentativa e bloqueou. O alvo estava alerta.`,
      icon: '🛡️'
    },
    partial_success: {
      title: 'Sucesso parcial',
      description: `Você interrompeu a abordagem. ${targetName} permaneceu cauteloso.`,
      icon: '⏸️'
    }
  };
  return narratives[outcome] || narratives.partial_success;
}

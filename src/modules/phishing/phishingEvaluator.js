/**
 * Avaliador rule-based para mensagens de phishing
 * Regras: urgência, CTA, contexto, naturalidade, repetição, linguagem
 */

import { PHISHING_APPROACHES } from '../../store/phishingStore';

const URGENCY_PATTERNS = [
  /\b(urgente|urgência|imediat[ao]|agora|hoje|prazo|última chance|24h|48h|expira|vencimento)\b/i,
  /\b(asap|as soon as possible)\b/i,
  /\b(bloqueado|suspens[ao]|verifique)\b/i
];

const CTA_PATTERNS = [
  /\b(clique|click|acesse|acessar|abrir|abrir link|verificar|confirmar)\b/i,
  /\b(responda|responder|preencha|atualize|atualizar)\b/i,
  /\b(baixe|download|envie|enviar)\b/i,
  /\[.*?\](\(https?:\/\/[^)]+\)|\[link\])/i,
  /\b(link|url|endereço)\b.*\b(abaixo|aqui|seguir)\b/i
];

const CONTEXT_PATTERNS = [
  /\b(conta|senha|banco|cartão|pagamento|reembolso)\b/i,
  /\b(verificação|segurança|suspensão|atividade)\b/i,
  /\b(empresa|suporte|serviço|tecnologia)\b/i,
  /\b(oferta|promoção|desconto|ganhe|prêmio)\b/i
];

/** Verifica se o texto contém padrões de urgência */
export function hasUrgency(text) {
  if (!text?.trim()) return false;
  return URGENCY_PATTERNS.some((p) => p.test(text));
}

/** Verifica se o texto contém call-to-action */
export function hasCTA(text) {
  if (!text?.trim()) return false;
  return CTA_PATTERNS.some((p) => p.test(text));
}

/** Verifica se o texto contém contexto plausível */
export function hasContext(text) {
  if (!text?.trim()) return false;
  return CONTEXT_PATTERNS.some((p) => p.test(text));
}

/** Verifica se a abordagem escolhida está presente no texto */
export function approachMatchesText(approachId, text) {
  const approach = PHISHING_APPROACHES.find((a) => a.id === approachId);
  if (!approach) return false;
  const lower = text.toLowerCase();
  return approach.keywords.some((kw) => lower.includes(kw.toLowerCase()));
}

/** Score de naturalidade: variedade de palavras, poucos caracteres repetidos */
function getNaturalnessScore(text) {
  if (!text?.trim()) return 0;
  const words = text.trim().split(/\s+/);
  const uniqueWords = new Set(words.map((w) => w.toLowerCase()));
  const varietyRatio = uniqueWords.size / Math.max(1, words.length);
  const repeatedChars = (text.match(/(.)\1{2,}/g) || []).length;
  const capsRatio = (text.match(/[A-Z]/g) || []).length / Math.max(1, text.length);
  let score = 0;
  if (varietyRatio > 0.5) score += 5;
  if (varietyRatio > 0.7) score += 5;
  if (repeatedChars === 0) score += 5;
  if (capsRatio < 0.3) score += 5;
  return Math.min(20, score);
}

/** Detecta repetição excessiva de palavras ou frases */
function getRepetitionPenalty(text) {
  if (!text?.trim()) return 0;
  const words = text.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  const counts = {};
  words.forEach((w) => { counts[w] = (counts[w] || 0) + 1; });
  const maxCount = Math.max(...Object.values(counts), 1);
  if (maxCount >= 4) return 15;
  if (maxCount >= 3) return 8;
  return 0;
}

/** Avalia linguagem: cumprimento, pontuação, tom profissional */
function getLanguageScore(text) {
  if (!text?.trim()) return 0;
  let score = 0;
  const hasGreeting = /\b(prezad[oa]|olá|bom dia|boa tarde|caro|estimad[oa]|senhor[ea])\b/i.test(text);
  const hasPunctuation = /[.!?]/.test(text);
  const hasReasonableSentences = (text.match(/[.!?]/g) || []).length >= 1;
  const noExcessiveExclamation = (text.match(/!/g) || []).length <= 3;
  if (hasGreeting) score += 5;
  if (hasPunctuation) score += 3;
  if (hasReasonableSentences) score += 5;
  if (noExcessiveExclamation) score += 5;
  return Math.min(15, score);
}

/**
 * Calcula score e sucesso da mensagem
 * @param {object} target - alvo (com susceptibility)
 * @param {string} approachId - abordagem escolhida
 * @param {string} message - mensagem do jogador
 * @returns {{ score, success, feedback, breakdown }}
 */
export function evaluatePhishingMessage(target, approachId, message) {
  const text = (message || '').trim();
  const breakdown = {
    realism: 0,
    correctApproach: 0,
    textQuality: 0
  };

  // 1. Realismo (0-40): urgência + CTA + contexto
  let realism = 0;
  if (hasUrgency(text)) realism += 15;
  if (hasCTA(text)) realism += 15;
  if (hasContext(text)) realism += 10;
  breakdown.realism = realism;

  // 2. Escolha correta (0-30): abordagem correta para o alvo
  const susceptibility = target?.susceptibility?.[approachId] ?? 0.5;
  const approachMatch = approachMatchesText(approachId, text);
  const correctApproach = approachMatch ? Math.round(susceptibility * 30) : 0;
  breakdown.correctApproach = correctApproach;

  // 3. Texto (0-30): qualidade geral (comprimento, coerência)
  const minLength = 20;
  const hasReasonableLength = text.length >= minLength;
  const hasNoExcessiveCaps = (text.match(/[A-Z]/g) || []).length < text.length * 0.5;
  let textQuality = 0;
  if (hasReasonableLength) textQuality += 10;
  if (hasNoExcessiveCaps) textQuality += 5;
  if (text.length >= 50 && text.length <= 500) textQuality += 5;

  // 4. Naturalidade (0-20)
  const naturalness = getNaturalnessScore(text);
  breakdown.naturalness = naturalness;

  // 5. Linguagem (0-15)
  const languageScore = getLanguageScore(text);
  breakdown.language = languageScore;

  // 6. Penalidade por repetição
  const repetitionPenalty = getRepetitionPenalty(text);
  breakdown.repetitionPenalty = repetitionPenalty;

  textQuality = Math.min(30, textQuality + naturalness + languageScore - repetitionPenalty);
  breakdown.textQuality = textQuality;

  const score = Math.max(0, Math.min(100, realism + correctApproach + textQuality));
  const success = score >= 50;

  const feedback = [];
  if (!hasUrgency(text) && approachId === 'urgency')
    feedback.push('A abordagem de urgência não está clara na mensagem.');
  if (!hasCTA(text)) feedback.push('Falta um call-to-action claro (ex: clique, acesse, verifique).');
  if (!hasContext(text)) feedback.push('O contexto poderia ser mais plausível.');
  if (text.length < minLength) feedback.push('Mensagem muito curta para ser convincente.');
  if (repetitionPenalty > 0) feedback.push('Evite repetir palavras em excesso.');
  if (naturalness < 10) feedback.push('Varie o vocabulário para parecer mais natural.');
  if (languageScore < 8) feedback.push('Use cumprimento e pontuação adequada.');
  if (approachMatch) feedback.push(`Boa aplicação da abordagem "${approachId}".`);
  if (success) feedback.push('Simulação eficaz!');

  return {
    score,
    success,
    feedback,
    breakdown,
    checks: {
      hasUrgency: hasUrgency(text),
      hasCTA: hasCTA(text),
      hasContext: hasContext(text),
      approachMatch
    }
  };
}

/**
 * Modo História - narrativa contínua com casos encadeados
 */

export const STORY_CHAPTERS = [
  {
    id: 'ch1',
    title: 'Capítulo 1: Os Primeiros Passos',
    narrative: 'Você foi recrutado pela unidade de inteligência de fontes abertas. Seu primeiro briefing: um analista de TI expôs credenciais em plataformas públicas. Prove seu valor descobrindo as informações comprometidas.',
    cases: ['funcionario-descuidado'],
    nextChapterId: 'ch2',
    reward: '+25 XP bônus'
  },
  {
    id: 'ch2',
    title: 'Capítulo 2: A Rede Expande',
    narrative: 'Sua reputação cresce. Uma desenvolvedora sênior commitou uma API key em um repositório público. Investigue suas pegadas digitais e mostre que você domina as técnicas de OSINT.',
    cases: ['dev-exposto'],
    nextChapterId: 'ch3',
    reward: '+35 XP bônus'
  },
  {
    id: 'ch3',
    title: 'Capítulo 3: Freelancer Comprometida',
    narrative: 'Uma freelancer de desenvolvimento está com a reputação em risco. Um cliente alega que suas credenciais foram expostas em paste sites. Rastreie fóruns e redes para encontrar o vazamento real.',
    cases: ['freelancer-comprometido'],
    nextChapterId: 'ch4',
    reward: '+40 XP bônus'
  },
  {
    id: 'ch4',
    title: 'Capítulo 4: CTO Vazado',
    narrative: 'O CTO de uma fintech foi alvo de um ataque direcionado. Dados corporativos apareceram em um fórum underground. Investigue a origem do vazamento e identifique quais credenciais estão comprometidas.',
    cases: ['cto-vazado'],
    nextChapterId: 'ch5',
    reward: '+45 XP bônus'
  },
  {
    id: 'ch5',
    title: 'Capítulo 5: O Influencer',
    narrative: 'Um influencer de tech está sendo alvo de doxxing. Múltiplos perfis falsos foram criados. Separe fatos de ficção e identifique os dados reais.',
    cases: ['influencer-vazado'],
    nextChapterId: 'ch6',
    reward: '+50 XP bônus'
  },
  {
    id: 'ch6',
    title: 'Capítulo 6: O Executivo',
    narrative: 'Um whistleblower entregou um dossiê sobre um CFO. Investigue, reúna evidências e depois decida: usar os dados em uma simulação de phishing ou encerrar a missão.',
    cases: ['executivo-alvo'],
    nextChapterId: 'ch7',
    reward: '+75 XP bônus',
    requiresPhishing: true
  },
  {
    id: 'ch7',
    title: 'Capítulo 7: Operação Final',
    narrative: 'Sua tarefa mais complexa: infiltrar uma rede de uma startup de segurança. A fundadora é o pivô. Coleta de intelligence e execução — pense como um operador.',
    cases: ['rede-interna'],
    nextChapterId: null,
    reward: '+100 XP bônus',
    requiresPhishing: true
  }
];

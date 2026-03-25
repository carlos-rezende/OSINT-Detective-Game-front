import { PhishingTargetPage } from './PhishingTargetPage';
import { PhishingApproachPage } from './PhishingApproachPage';
import { PhishingMessagePage } from './PhishingMessagePage';
import { PhishingResultPage } from './PhishingResultPage';

export const PhishingModule = {
  id: 'phishing',
  name: 'Phishing Simulator',
  icon: '🎣',
  description: 'Simule ataques de phishing para treinamento',
  screens: {
    target: PhishingTargetPage,
    approach: PhishingApproachPage,
    message: PhishingMessagePage,
    result: PhishingResultPage
  },
  defaultScreen: 'target'
};

import { OSINTCasesPage } from './OSINTCasesPage';
import { BriefingPage } from '../../pages/BriefingPage';
import { InvestigationPage } from '../../pages/InvestigationPage';
import { ResultPage } from '../../pages/ResultPage';

export const OSINTModule = {
  id: 'osint',
  name: 'OSINT Detective',
  icon: '🔍',
  description: 'Investigue casos usando fontes abertas',
  screens: {
    cases: OSINTCasesPage,
    briefing: BriefingPage,
    investigation: InvestigationPage,
    result: ResultPage
  },
  defaultScreen: 'cases'
};

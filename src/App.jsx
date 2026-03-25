import { useState } from 'react';
import { Layout } from './components/Layout';
import { Toast } from './components/Toast';
import { ClueFeedback } from './components/ClueFeedback';
import { WelcomeModal } from './components/WelcomeModal';
import { LevelUpModal } from './components/LevelUpModal';
import { MomentCelebration } from './components/MomentCelebration';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { OnboardingTour } from './components/OnboardingTour';
import { useEventSubscriptions } from './hooks/useEventSubscriptions';
import { useAppInit } from './hooks/useAppInit';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { TerminalBoot } from './components/TerminalBoot';
import { HomePage } from './pages/HomePage';
import { BriefingPage } from './pages/BriefingPage';
import { InvestigationPage } from './pages/InvestigationPage';
import { ResultPage } from './pages/ResultPage';
import { OSINTCasesPage } from './modules/osint/OSINTCasesPage';
import { PhishingTargetPage } from './modules/phishing/PhishingTargetPage';
import { PhishingApproachPage } from './modules/phishing/PhishingApproachPage';
import { PhishingMessagePage } from './modules/phishing/PhishingMessagePage';
import { PhishingResponsePage } from './modules/phishing/PhishingResponsePage';
import { PhishingResultPage } from './modules/phishing/PhishingResultPage';
import { RankingPage } from './pages/RankingPage';
import { GlobalRankingPage } from './pages/GlobalRankingPage';
import { PlayerProfilePage } from './pages/PlayerProfilePage';
import { AchievementsPage } from './pages/AchievementsPage';
import { StoryModePage } from './pages/StoryModePage';
import { useGameStore } from './store/gameStore';
import { usePlayerStore } from './store/playerStore';

export default function App() {
  const [bootDone, setBootDone] = useState(false);
  const screen = useGameStore((s) => s.screen);
  const levelUpModal = useGameStore((s) => s.levelUpModal);
  const setLevelUpModal = useGameStore((s) => s.setLevelUpModal);
  const username = usePlayerStore((s) => s.username);

  useEventSubscriptions();
  useAppInit();
  useKeyboardShortcuts();

  const showBoot = () => {
    try {
      return !sessionStorage.getItem('osint_boot_seen');
    } catch {
      return true;
    }
  };

  const handleBootComplete = () => {
    try {
      sessionStorage.setItem('osint_boot_seen', '1');
    } catch (_) {}
    setBootDone(true);
  };

  if (showBoot() && !bootDone) {
    return <TerminalBoot onComplete={handleBootComplete} />;
  }

  return (
    <>
      {!username && <WelcomeModal />}
      {levelUpModal && (
        <LevelUpModal
          level={levelUpModal}
          onClose={() => setLevelUpModal(null)}
        />
      )}
      <MomentCelebration />
      <PWAInstallBanner />
      <OnboardingTour />
      <ClueFeedback />
      <Toast />
      <Layout>
        <div className="animate-screen-enter">
          {screen === 'home' && <HomePage />}
          {screen === 'osint-cases' && <OSINTCasesPage />}
          {screen === 'briefing' && <BriefingPage />}
          {screen === 'investigation' && <InvestigationPage />}
          {screen === 'result' && <ResultPage />}
          {screen === 'phishing-target' && <PhishingTargetPage />}
          {screen === 'phishing-approach' && <PhishingApproachPage />}
          {screen === 'phishing-message' && <PhishingMessagePage />}
          {screen === 'phishing-response' && <PhishingResponsePage />}
          {screen === 'phishing-result' && <PhishingResultPage />}
          {screen === 'ranking' && <RankingPage />}
          {screen === 'globalRanking' && <GlobalRankingPage />}
          {screen === 'profile' && <PlayerProfilePage />}
          {screen === 'achievements' && <AchievementsPage />}
          {screen === 'story-mode' && <StoryModePage />}
        </div>
      </Layout>
    </>
  );
}

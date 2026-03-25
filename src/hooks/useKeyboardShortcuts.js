import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

export function useKeyboardShortcuts() {
  const screen = useGameStore((s) => s.screen);
  const setScreen = useGameStore((s) => s.setScreen);
  const setModule = useGameStore((s) => s.setModule);
  const levelUpModal = useGameStore((s) => s.levelUpModal);
  const setLevelUpModal = useGameStore((s) => s.setLevelUpModal);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        if (levelUpModal) setLevelUpModal(null);
      }

      if (screen === 'home') {
        if (e.key === '1') { setModule('osint'); setScreen('osint-cases'); }
        if (e.key === '2') { setModule('phishing'); setScreen('phishing-target'); }
        if (e.key === '3') { setModule('story'); setScreen('story-mode'); }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [screen, levelUpModal, setScreen, setModule, setLevelUpModal]);
}

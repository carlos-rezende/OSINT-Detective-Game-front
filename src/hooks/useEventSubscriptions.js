import { useEffect } from 'react';
import { subscribe, EVENTS } from '../engine/eventEngine';
import { playUnlockSound, playHintSound } from '../utils/sounds';
import { useGameStore } from '../store/gameStore';

/**
 * Hook que registra subscriptions ao event engine
 * Toca som de unlock quando fontes são desbloqueadas
 * Toca som ao usar dica e ao desbloquear dica
 */
export function useEventSubscriptions() {
  const soundEnabled = useGameStore((s) => s.soundEnabled);

  useEffect(() => {
    const unsubUnlock = subscribe(EVENTS.UNLOCK, () => {
      if (soundEnabled) playUnlockSound();
    });
    const unsubHintUnlock = subscribe(EVENTS.HINT_UNLOCKED, () => {
      if (soundEnabled) playUnlockSound();
    });
    const unsubHintUsed = subscribe(EVENTS.HINT_USED, () => {
      if (soundEnabled) playHintSound();
    });
    return () => {
      unsubUnlock();
      unsubHintUnlock();
      unsubHintUsed();
    };
  }, [soundEnabled]);
}

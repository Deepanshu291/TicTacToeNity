import { useEffect, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { useAudioPlayer } from 'expo-audio';

import { useAppStore } from '../../store/appStore';
import { useGameStore } from '../../store/gameStore';

export function GameFeedbackEffects() {
  const event = useGameStore((state) => state.uiEvent);
  const { soundEnabled, hapticsEnabled } = useAppStore((state) => state.settings);
  const lastHandledEventId = useRef(0);

  const placePlayer = useAudioPlayer(require('../../../assets/audio/place.wav'));
  const movePlayer = useAudioPlayer(require('../../../assets/audio/move.wav'));
  const invalidPlayer = useAudioPlayer(require('../../../assets/audio/invalid.wav'));
  const winPlayer = useAudioPlayer(require('../../../assets/audio/win.wav'));
  const drawPlayer = useAudioPlayer(require('../../../assets/audio/draw.wav'));

  useEffect(() => {
    if (!event || event.id === lastHandledEventId.current) return;
    lastHandledEventId.current = event.id;

    if (soundEnabled) {
      if (event.type === 'invalid') play(invalidPlayer);
      if (event.type === 'place') {
        if (event.outcome?.type === 'draw') play(drawPlayer);
        else if (event.outcome?.type === 'win') play(winPlayer);
        else play(placePlayer);
      }
      if (event.type === 'move') {
        if (event.outcome?.type === 'draw') play(drawPlayer);
        else if (event.outcome?.type === 'win') play(winPlayer);
        else play(movePlayer);
      }
    }

    if (!hapticsEnabled) return;
    if (event.type === 'invalid') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
    } else if (event.type === 'place' || event.type === 'move') {
      if (event.outcome?.type === 'win') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      } else if (event.outcome?.type === 'draw') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
      } else {
        void Haptics.impactAsync(
          event.type === 'place' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium,
        ).catch(() => undefined);
      }
    } else if (event.type === 'selection') {
      void Haptics.selectionAsync().catch(() => undefined);
    }
  }, [
    event,
    hapticsEnabled,
    soundEnabled,
    placePlayer,
    movePlayer,
    invalidPlayer,
    winPlayer,
    drawPlayer,
  ]);

  return null;
}

function play(player: ReturnType<typeof useAudioPlayer>): void {
  player.seekTo(0);
  player.play();
}

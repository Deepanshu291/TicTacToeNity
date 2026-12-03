import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { useAppStore } from '../../store/appStore';
import { useGameStore } from '../../store/gameStore';
import { GameScreen } from './GameScreen';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

jest.mock('react-native-reanimated', () => {
  const Native = require('react-native');
  const transition = { duration: () => transition, delay: () => transition, springify: () => transition, damping: () => transition };
  return {
    __esModule: true,
    default: { View: Native.View, Text: Native.Text },
    View: Native.View,
    Text: Native.Text,
    Easing: { out: (easing: unknown) => easing, cubic: 'cubic' },
    FadeIn: transition,
    FadeInDown: transition,
    FadeOut: transition,
    LinearTransition: transition,
    ZoomIn: transition,
    useAnimatedStyle: (style: () => object) => style(),
    useSharedValue: (value: unknown) => ({ value }),
    withSpring: (value: unknown) => value,
    withTiming: (value: unknown) => value,
  };
});

jest.mock('expo-audio', () => ({
  useAudioPlayer: () => ({ play: jest.fn(), seekTo: jest.fn() }),
}), { virtual: true });

jest.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Error: 'error', Success: 'success', Warning: 'warning' },
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
}), { virtual: true });

function renderGameScreen() {
  return render(<GameScreen />);
}

beforeEach(() => {
  useGameStore.getState().startNewGame();
  useAppStore.setState({
    settings: { soundEnabled: true, hapticsEnabled: true },
    completedMatches: [],
    persistenceError: null,
    isHydrated: true,
  });
});

describe('local game screen', () => {
  it('renders a labeled board and advances through placement, selection, and movement', async () => {
    const view = await renderGameScreen();

    expect(view.getByText('PLACEMENT PHASE')).toBeTruthy();
    expect(view.getByText('X TO MOVE')).toBeTruthy();
    expect(view.getByRole('button', { name: 'Tile 1, empty' })).toBeTruthy();
    expect(view.getByText('Movement actions: 0 / 20')).toBeTruthy();

    const placements = [
      'Tile 1, empty',
      'Tile 4, empty',
      'Tile 2, empty',
      'Tile 5, empty',
      'Tile 7, empty',
      'Tile 9, empty',
    ];
    for (const accessibleName of placements) {
      await fireEvent.press(view.getByRole('button', { name: accessibleName }));
    }

    expect(view.getByText('MOVEMENT PHASE')).toBeTruthy();
    expect(view.getByText('X TO MOVE')).toBeTruthy();
    await fireEvent.press(view.getByRole('button', { name: 'Tile 7, X piece' }));
    expect(view.getByRole('button', { name: 'Tile 8, legal destination' })).toBeTruthy();

    await fireEvent.press(view.getByRole('button', { name: 'Tile 8, legal destination' }));
    expect(view.getByText('Movement actions: 1 / 20')).toBeTruthy();
    expect(view.getByText('O TO MOVE')).toBeTruthy();
    expect(view.getByRole('button', { name: 'Tile 7, cooling down, unavailable' })).toBeTruthy();
    expect(view.getByRole('button', { name: 'Tile 8, X piece' })).toBeTruthy();
  });

  it('restarts the match and clears selection and feedback', async () => {
    const view = await renderGameScreen();
    await fireEvent.press(view.getByRole('button', { name: 'Tile 1, empty' }));
    await fireEvent.press(view.getByRole('button', { name: 'Restart Game' }));

    expect(view.getByText('X TO MOVE')).toBeTruthy();
    expect(view.getByText('Movement actions: 0 / 20')).toBeTruthy();
    expect(view.getByRole('button', { name: 'Tile 1, empty' })).toBeTruthy();
  });

  it('lets players turn sound and haptics off independently', async () => {
    const view = await renderGameScreen();

    await fireEvent(view.getByRole('switch', { name: 'Sound effects' }), 'valueChange', false);
    await fireEvent(view.getByRole('switch', { name: 'Haptic feedback' }), 'valueChange', false);

    await waitFor(() => {
      expect(useAppStore.getState().settings).toEqual({ soundEnabled: false, hapticsEnabled: false });
    });
  });
});

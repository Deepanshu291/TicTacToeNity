import { fireEvent, render } from '@testing-library/react-native';

import { useGameStore } from '../../store/gameStore';
import { GameScreen } from './GameScreen';

function renderGameScreen() {
  return render(<GameScreen />);
}

beforeEach(() => {
  useGameStore.getState().startNewGame();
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
});

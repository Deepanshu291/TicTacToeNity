import { colors } from '../src/theme/colors';

describe('theme colors', () => {
  it('defines the core game palette', () => {
    expect(colors.background).toBe('#101827');
    expect(colors.x).not.toBe(colors.o);
  });
});

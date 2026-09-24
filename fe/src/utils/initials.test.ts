import { describe, expect, it } from 'vitest';
import { initials } from './initials';

describe('initials', () => {
  it.each([
    ['Demo Budi', 'DB'],
    ['  demo   ana  maria ', 'DM'],
    ['eka', 'EK'],
    ['x', 'X'],
  ])('shortens %s', (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});

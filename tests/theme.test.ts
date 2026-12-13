import { describe, expect, it } from 'vitest';
import { inviteTheme } from '../app/p/[token]/theme';
import type { Person, Profile } from '../lib/types';

function personWith(profile?: Partial<Profile>): Person {
  return {
    id: 'p1',
    name: 'Ada',
    token: 'tokentokentoken',
    gifteeId: 'p2',
    status: 'ready',
    profile: profile && { line: '', likes: [], interests: [], budget: 50, diet: [], ...profile },
  };
}

describe('inviteTheme', () => {
  it.each([
    [['baking', 'mystery novels'], 'recipe'],
    [['football', 'trail running'], 'match'],
    [['anime', 'drawing'], 'adventure'],
    [['board games', 'puzzles'], 'adventure'],
    [['jazz records', 'knitting'], 'parcel'],
    [['watercolor painting', 'tea'], 'parcel'],
  ] as const)('maps %j to %s', (interests, theme) => {
    expect(inviteTheme(personWith({ interests: [...interests] }))).toBe(theme);
  });

  it('uses a recorded like when interests do not match', () => {
    expect(inviteTheme(personWith({ interests: ['the best apple pie'], likes: ['Cooking'] }))).toBe('recipe');
  });

  it('falls back to the classic parcel without a profile', () => {
    expect(inviteTheme(personWith())).toBe('parcel');
  });
});

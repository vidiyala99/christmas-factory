import { describe, expect, it } from 'vitest';
import { inviteTheme } from '../app/p/[token]/theme';
import { newFamily } from '../lib/family';
import { leadFor } from '../lib/lead';
import { applyProfile } from '../lib/profile';
import { STATIONS } from '../lib/stations';
import type { Family, Person } from '../lib/types';

function setup(interests: string[], lead?: string): { family: Family; person: Person } {
  const person: Person = {
    id: 'p1',
    name: 'Ada',
    token: 'tokentokentoken',
    gifteeId: 'p2',
    status: 'ready',
    lead,
    profile: { line: '', likes: [], interests, budget: 50, diet: [] },
  };
  const other: Person = { id: 'p2', name: 'Bo', token: 'tokentokentok2n', gifteeId: 'p1', status: 'ready' };
  const family: Family = {
    id: 'famfamfamfamfam1',
    orgToken: 'orgorgorgorgorg1',
    createdAt: '2026-12-13T00:00:00.000Z',
    approved: true,
    people: [person, other],
    memories: [],
  };
  return { family, person };
}

describe('inviteTheme', () => {
  it('follows a baking lead to the recipe book', () => {
    const { family, person } = setup(['baking', 'mystery novels'], 'baking');
    expect(inviteTheme(family, person)).toBe('recipe');
  });

  it.each([
    [['football', 'trail running'], 'match'],
    [['anime', 'drawing'], 'adventure'],
    [['board games', 'puzzles'], 'adventure'],
    [['poetry', 'gardening'], 'parcel'],
  ] as const)('maps a plans lead with %j to %s', (interests, theme) => {
    const { family, person } = setup([...interests], 'plans');
    expect(inviteTheme(family, person)).toBe(theme);
  });

  it.each([
    [['football', 'trail running'], 'match'],
    [['anime', 'drawing'], 'adventure'],
    [['board games', 'puzzles'], 'adventure'],
  ] as const)('themes a santa lead with %j as %s via the interests fallback', (interests, theme) => {
    const { family, person } = setup([...interests], 'santa');
    expect(inviteTheme(family, person)).toBe(theme);
  });

  it('prefers match over quest when both kinds of interests are present', () => {
    const { family, person } = setup(['anime', 'football'], 'plans');
    expect(inviteTheme(family, person)).toBe('match');
  });

  it('stays a parcel for neutral interests on any other lead', () => {
    for (const lead of ['santa', 'shopping', 'tree', undefined]) {
      const { family, person } = setup(['poetry', 'gardening'], lead);
      expect(inviteTheme(family, person)).toBe('parcel');
    }
  });
});

describe('inviteTheme and the lead station agree for the seed family', () => {
  const LINES: [string, string][] = [
    ['Marigold', 'mum, loves baking and mystery novels, vegetarian, makes the best apple pie, $50'],
    ['Barnaby', 'brother, into board games and puzzles, $20'],
    ['Clementine', 'loves watercolor painting and tea, nut allergy, $100'],
    ['Rufus', 'uncle, football and trail running, remember when he got the canoe stuck on a sandbar at the lake, $50'],
    ['Winifred', 'grandma, jazz records and knitting, $50'],
    ['Ozzie', 'cousin, obsessed with anime and drawing, $20'],
    ['Hazelnut', 'loves poetry and gardening, gluten-free, $100'],
    ['Juniper', ''],
  ];

  const family = newFamily(
    LINES.map(([name]) => name),
    (max) => max - 1,
  );
  family.people.forEach((p, i) => applyProfile(family, p, LINES[i][1]));

  it('never themes an invite differently from its lead station', () => {
    for (const p of family.people) {
      const lead = leadFor(family, p.id, STATIONS);
      const theme = inviteTheme(family, { ...p, lead });
      if (lead === 'baking') expect(theme).toBe('recipe');
      else if (lead === 'plans') expect(theme).not.toBe('recipe');
      else expect(theme).toBe('parcel');
    }
  });

  it('gives the baking mum the recipe theme', () => {
    const mum = family.people.find((p) => p.name === 'Marigold')!;
    const lead = leadFor(family, mum.id, STATIONS);
    expect(lead).toBe('baking');
    expect(inviteTheme(family, { ...mum, lead })).toBe('recipe');
  });
});

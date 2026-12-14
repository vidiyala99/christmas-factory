import { describe, expect, it } from 'vitest';
import { inviteTheme } from '../app/p/[token]/theme';
import { readyInviteStations } from '../app/p/[token]/ready-stations';
import { newFamily } from '../lib/family';
import { currentLead } from '../lib/personalization';
import { applyProfile } from '../lib/profile';
import { STATIONS } from '../lib/stations';
import type { Person } from '../lib/types';

function setup() {
  const family = newFamily(['Ada', 'Bo', 'Cy'], (max) => max - 1);
  family.approved = true;
  const person = family.people[0];
  applyProfile(family, person, 'loves baking and mystery novels');
  person.status = 'ready';
  person.lead = 'baking';
  person.stations = Object.fromEntries(STATIONS.map((station) => [station.id, { status: 'ready', output: {}, attempts: 1 }]));
  return { family, person };
}

function add(person: Person, additions: Partial<NonNullable<Person['selfReported']>>): void {
  person.selfReported = {
    likes: [], interests: '', diet: [], giftIdeas: '', updatedAt: '2026-12-14T12:00:00.000Z', ...additions,
  };
}

describe('recipient-first invite personalization', () => {
  it('keeps the organizer-based lead and theme until the recipient adds interests', () => {
    const { family, person } = setup();
    expect(currentLead(family, person)).toBe('baking');
    expect(inviteTheme(family, person)).toBe('recipe');
  });

  it('lets the recipient\'s typed football interest replace the organizer\'s baking guess', () => {
    const { family, person } = setup();
    const gifteeId = person.gifteeId;
    add(person, { interests: 'football' });

    expect(currentLead(family, person)).toBe('plans');
    expect(inviteTheme(family, person)).toBe('match');
    expect(readyInviteStations(family, person)[0].id).toBe('plans');
    expect(person.lead).toBe('baking');
    expect(person.profile?.interests).toEqual(['baking', 'mystery novels']);
    expect(person.gifteeId).toBe(gifteeId);
  });

  it('uses selected chips as self-reported signals too', () => {
    const { family, person } = setup();
    add(person, { likes: ['Games'] });
    expect(currentLead(family, person)).toBe('plans');
    expect(inviteTheme(family, person)).toBe('adventure');
  });

  it('does not treat diet or gift ideas as inferred interests', () => {
    const { family, person } = setup();
    add(person, { diet: ['Vegan'], giftIdeas: 'football tickets' });
    expect(currentLead(family, person)).toBe('baking');
    expect(inviteTheme(family, person)).toBe('recipe');
  });
});

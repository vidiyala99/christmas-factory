import { describe, expect, it } from 'vitest';
import { buildPage } from '../lib/factory';
import { leadFor, tagScore } from '../lib/lead';
import { applyProfile, parseEntries, parseProfile } from '../lib/profile';
import { STATIONS } from '../lib/stations';
import type { Station } from '../lib/stations/types';
import { newFamily } from '../lib/family';
import type { Family } from '../lib/types';

describe('parseEntries', () => {
  it('reads one person per line', () => {
    const r = parseEntries('Mum: loves baking, $50\nleo: anime\nUncle Ray');
    expect(r).toEqual({
      entries: [
        { name: 'Mum', line: 'loves baking, $50' },
        { name: 'Leo', line: 'anime' },
        { name: 'Uncle Ray', line: '' },
      ],
    });
  });
  it('still accepts a comma-separated list of names', () => {
    expect(parseEntries('Ada, Bram, Cleo')).toMatchObject({ entries: [{ name: 'Ada' }, { name: 'Bram' }, { name: 'Cleo' }] });
  });
  it('rejects too few people and duplicates', () => {
    expect(parseEntries('Ada: x\nBram: y')).toHaveProperty('error');
    expect(parseEntries('Ada\nada\nBram')).toHaveProperty('error');
  });
});

describe('parseProfile', () => {
  it('pulls interests, diet, relation, dish, memory and budget from one line', () => {
    const p = parseProfile('mum, loves baking and mystery novels, vegetarian, makes the best apple pie, remember when she burned the turkey, $60');
    expect(p.relation).toBe('Parent');
    expect(p.interests).toEqual(['baking', 'mystery novels']);
    expect(p.diet).toEqual(['Vegetarian']);
    expect(p.dish).toBe('apple pie');
    expect(p.memory).toBe('Remember when she burned the turkey');
    expect(p.budget).toBe(50);
    expect(p.likes).toEqual(expect.arrayContaining(['Cooking', 'Books']));
  });
  it('defaults the budget to $50 and keeps unknown interests', () => {
    const p = parseProfile('into anime');
    expect(p.budget).toBe(50);
    expect(p.interests).toEqual(['anime']);
    expect(p.likes).toEqual(['Art']);
  });
});

describe('lead selection', () => {
  const fake = (id: string, tags: string[]): Station => ({ ...STATIONS[0], id, tags });
  it('scores by interest stems', () => {
    expect(tagScore(['baking', 'recipes'], ['bake', 'anime'])).toBe(1);
  });
  it('leads with the station matching the person, santa on ties', () => {
    const f = newFamily(['Mum', 'Leo', 'Ray'], (m) => 0);
    applyProfile(f, f.people[0], 'loves baking');
    applyProfile(f, f.people[1], 'into anime');
    const stations = [STATIONS[0], fake('baking', ['baking', 'cooking']), fake('plans', ['anime', 'football'])];
    expect(leadFor(f, f.people[0].id, stations)).toBe('baking');
    expect(leadFor(f, f.people[1].id, stations)).toBe('plans');
    expect(leadFor(f, f.people[2].id, stations)).toBe('santa');
  });
});

describe('factory runs every station through generate -> check -> retry -> blocked', () => {
  function fam(): Family {
    const f = newFamily(['Ada', 'Bram', 'Cleo'], () => 0);
    f.people.forEach((p, i) => applyProfile(f, p, ['loves baking, $50', 'board games, $20', 'anime, $100'][i]));
    return f;
  }
  const ok = (): Station<number, number> => ({
    ...(STATIONS[0] as Station),
    id: 'extra',
    title: 'Extra',
    tags: ['baking'],
    buildInput: () => 1,
    generate: async (_i, feedback) => feedback.length,
    check: (o) => (o === 1 ? { ok: true } : { ok: false, reasons: ['first try is always wrong'] }),
  });

  it('builds from organizer lines with no forms, sets the lead', async () => {
    const f = fam();
    const r = await buildPage(f, f.people[0].id, [STATIONS[0], ok()]);
    expect(r?.status).toBe('ready');
    expect(r?.stations?.santa.status).toBe('ready');
    expect(r?.stations?.extra).toMatchObject({ status: 'ready', attempts: 2, output: 1 });
    expect(r?.lead).toBe('extra');
    expect(r?.page?.gifts).toHaveLength(3);
  });

  it('blocks the invite when a station fails twice, with the station named in the reasons', async () => {
    const f = fam();
    const bad = { ...ok(), check: () => ({ ok: false as const, reasons: ['nope'] }) };
    const r = await buildPage(f, f.people[0].id, [STATIONS[0], bad]);
    expect(r?.status).toBe('blocked');
    expect(r?.blockReasons).toEqual(['Extra: nope']);
  });

  it('uses an organizer memory on the santa page', async () => {
    const f = fam();
    applyProfile(f, f.people[0], 'loves baking, remember when we built a snowman by the frozen lake, $50');
    const r = await buildPage(f, f.people[0].id);
    expect(r?.status).toBe('ready');
    expect(r?.page?.memories[0].text).toContain('snowman');
  });
});

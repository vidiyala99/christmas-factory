import { describe, expect, it } from 'vitest';
import { buildPage, applyBuild } from '../lib/factory';
import { newFamily } from '../lib/family';
import { previewSections } from '../lib/preview';
import { applyProfile } from '../lib/profile';
import { STATIONS } from '../lib/stations';
import type { Station } from '../lib/stations/types';

describe('organizer preview', () => {
  it('shows the lead first and masks Secret Santa output', async () => {
    const f = newFamily(['Ada', 'Bram', 'Cleo'], () => 0);
    f.people.forEach((p, i) => applyProfile(f, p, ['loves baking', 'games', 'anime'][i]));
    const baking: Station = {
      ...STATIONS[0],
      id: 'baking',
      title: 'Baking',
      tags: ['baking'],
      buildInput: () => 1,
      generate: async () => 'pie',
      check: () => ({ ok: true }),
    };
    const stations = [STATIONS[0], baking];
    const r = (await buildPage(f, f.people[0].id, stations))!;
    applyBuild(f, r, stations);
    const sections = previewSections(f.people[0], stations);
    expect(sections.map((s) => [s.station.id, s.kind, s.lead])).toEqual([
      ['baking', 'shown', true],
      ['santa', 'masked', false],
    ]);
    expect(JSON.stringify(sections)).not.toContain(f.people.find((p) => p.id === f.people[0].gifteeId)!.name);
  });
});

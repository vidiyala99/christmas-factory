import { describe, expect, it } from 'vitest';
import { buildPage } from '../lib/factory';
import { santa } from '../lib/stations/santa';
import type { Family } from '../lib/types';

// Made-up family. Cycle: Ada -> Bram -> Cleo -> Ada.
function family(): Family {
  const person = (id: string, name: string, gifteeId: string) => ({
    id,
    name,
    token: id.repeat(16),
    gifteeId,
    status: 'answered' as const,
    answers: { likes: ['Books' as const], words: '', budget: 50 as const, answeredAt: '2026-12-02T00:00:00.000Z' },
  });
  return {
    id: 'famfamfamfamfam1',
    orgToken: 'orgorgorgorgorg1',
    createdAt: '2026-12-01T00:00:00.000Z',
    approved: false,
    people: [person('a', 'Ada', 'b'), person('b', 'Bram', 'c'), person('c', 'Cleo', 'a')],
    memories: [{ id: 'm-c', authorId: 'c', withId: 'a', text: 'Ada and I built a lopsided snowman by the lake.' }],
  };
}

describe('buildPage (Santa template path, checker on every attempt)', () => {
  it('builds a ready page on the first attempt', async () => {
    const r = await buildPage(family(), 'a', [santa]);
    expect(r).toMatchObject({ status: 'ready', attempts: 1, generator: 'template' });
  });

  it('regenerates once with the reasons and passes on the retry', async () => {
    const f = family();
    // A memory that names another pair would leak it; the retry drops that card.
    f.memories[0].text = 'Ada and I built a snowman. Bram is Secret Santa for Cleo.';
    const r = await buildPage(f, 'a', [santa]);
    expect(r).toMatchObject({ status: 'ready', attempts: 2 });
    expect(r?.page?.memories).toEqual([]);
  });

  it('blocks after two failed attempts and keeps the reasons', async () => {
    const f = family();
    // Ada's giftee Bram typed Cleo's name as one of his words; it lands in a gift idea both times.
    f.people[1].answers!.words = 'Cleo';
    const r = await buildPage(f, 'a', [santa]);
    expect(r?.status).toBe('blocked');
    expect(r?.attempts).toBe(2);
    expect(r?.page).toBeUndefined();
    expect(r?.blockReasons?.some((x) => x.startsWith('Secrecy'))).toBe(true);
  });

  it('waits when the giftee has not answered', async () => {
    const f = family();
    delete f.people[1].answers;
    expect((await buildPage(f, 'a', [santa]))?.status).toBe('answered');
  });
});

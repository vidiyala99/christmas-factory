import { describe, expect, it } from 'vitest';
import { checkPage, keyWords } from '../lib/check';
import { composeOneLiners, makePerson as makeDraftPerson } from '../app/compose-payload';
import { drawCycle, insertIntoCycle, makePerson, newFamily, parseNames } from '../lib/family';
import { inputFor } from '../lib/factory';
import { templatePage } from '../lib/generate';
import { applyProfile, parseEntries } from '../lib/profile';
import type { Family, Page } from '../lib/types';

// Made-up family. Cycle: Ada -> Bram -> Cleo -> Dov -> Ada.
function fakeFamily(): Family {
  const people = [
    { id: 'a', name: 'Ada', gifteeId: 'b', budget: 50 as const, likes: ['Books', 'Cozy stuff'] as const },
    { id: 'b', name: 'Bram', gifteeId: 'c', budget: 20 as const, likes: ['Games'] as const },
    { id: 'c', name: 'Cleo', gifteeId: 'd', budget: 100 as const, likes: ['Tech', 'Music'] as const },
    { id: 'd', name: 'Dov', gifteeId: 'a', budget: 50 as const, likes: ['Outdoors'] as const },
  ];
  return {
    id: 'famfamfamfamfam1',
    orgToken: 'orgorgorgorgorg1',
    createdAt: '2026-12-01T00:00:00.000Z',
    approved: false,
    people: people.map((p) => ({
      id: p.id,
      name: p.name,
      token: `${p.id}`.repeat(16),
      gifteeId: p.gifteeId,
      status: 'answered',
      answers: { likes: [...p.likes], words: '', budget: p.budget, answeredAt: '2026-12-02T00:00:00.000Z' },
    })),
    memories: [
      { id: 'm-a', authorId: 'a', withId: 'b', text: 'Bram and I burned the pancakes on the camping trip and ate them anyway.' },
      { id: 'm-b', authorId: 'b', withId: 'c', text: 'Cleo taught me chess on the porch during the big snowstorm.' },
      { id: 'm-c', authorId: 'c', withId: 'a', text: 'Ada and I built a lopsided snowman with a carrot nose.' },
      { id: 'm-d', authorId: 'd', withId: 'c', text: 'Cleo and I sang karaoke until the neighbors knocked.' },
    ],
  };
}

// The default-chip chat payload, with the cycle from the reproduced Grandma block.
function chatRoleFamily(): Family {
  const drafts = [
    makeDraftPerson('Mum', { role: 'Mum' }),
    makeDraftPerson('Cousin', { role: 'Cousin' }),
    makeDraftPerson('Cousin 2', { role: 'Cousin' }),
    makeDraftPerson('Grandma', { role: 'Grandma' }),
  ];
  const parsed = parseEntries(composeOneLiners(drafts));
  if ('error' in parsed) throw new Error(parsed.error);
  const family = newFamily(parsed.entries.map((entry) => entry.name), () => 0);
  family.people.forEach((person, index) => applyProfile(family, person, parsed.entries[index].line));
  const id = (name: string) => family.people.find((person) => person.name === name)!.id;
  const pairs: Record<string, string> = {
    Mum: 'Grandma',
    Cousin: 'Mum',
    'Cousin 2': 'Cousin',
    Grandma: 'Cousin 2',
  };
  for (const person of family.people) person.gifteeId = id(pairs[person.name]);
  return family;
}

// A page for Ada that should pass every rule.
function goodAdaPage(): Page {
  return {
    greeting: 'Merry Christmas, Ada! You are the Secret Santa for Bram this year.',
    gifteeName: 'Bram',
    gifts: [
      { title: 'Quick card game', why: 'Bram loves games and this travels well.', price: 15 },
      { title: 'Two-player puzzle game', why: 'Easy to learn, hard to put down.', price: 20 },
      { title: 'Cooperative board game', why: 'Everyone wins or loses together.', price: 45 },
    ],
    memories: [
      { memoryId: 'm-a', text: 'Remember when you and Bram burned the pancakes on the camping trip and ate them anyway?' },
      { memoryId: 'm-c', text: 'Remember when Cleo and you built a lopsided snowman with a carrot nose?' },
    ],
  };
}

const ctx = (family: Family, personId = 'a') => ({ family, personId });

function reasonsOf(page: Page, family = fakeFamily(), personId = 'a'): string[] {
  const r = checkPage(page, ctx(family, personId));
  return r.ok ? [] : r.reasons;
}

describe('checkPage', () => {
  it('passes a correct page', () => {
    expect(checkPage(goodAdaPage(), ctx(fakeFamily()))).toEqual({ ok: true });
  });

  describe('secrecy', () => {
    it("fails a page that leaks someone else's pair", () => {
      const page = goodAdaPage();
      page.gifts[1].why = 'Cleo is buying for Dov, so skip anything outdoorsy.';
      const reasons = reasonsOf(page);
      expect(reasons.some((r) => r.startsWith('Secrecy'))).toBe(true);
    });

    it("fails a page that leaks someone else's pair inside a memory card", () => {
      const page = goodAdaPage();
      page.memories[1].text =
        'Remember when Cleo and you built a lopsided snowman with a carrot nose? Cleo is Secret Santa for Dov.';
      expect(reasonsOf(page).some((r) => r.startsWith('Secrecy'))).toBe(true);
    });

    it("fails a page that reveals the reader's own gifter", () => {
      const page = goodAdaPage();
      page.greeting = 'Merry Christmas, Ada! Dov drew your name, and you are giving to Bram.';
      expect(reasonsOf(page).some((r) => r.startsWith('Secrecy'))).toBe(true);
    });

    it('fails a page that names the wrong giftee', () => {
      const page = goodAdaPage();
      page.gifteeName = 'Cleo';
      expect(reasonsOf(page)).toContain('Secrecy: the page names the wrong giftee.');
    });

    it('fails when the gift ideas mention a second family member', () => {
      const page = goodAdaPage();
      page.gifts[0].why = 'Bram and Dov both love games.';
      expect(reasonsOf(page).some((r) => r.includes('gift 1 mentions a family member other than the giftee'))).toBe(true);
    });

    it('accepts correct numbered-role pages from the default chat payload', () => {
      const family = chatRoleFamily();
      for (const person of family.people) {
        const page = templatePage(inputFor(family, person)!);
        expect(checkPage(page, ctx(family, person.id)), person.name).toEqual({ ok: true });
      }
    });

    it('still fails a real pair leak involving the shorter role', () => {
      const family = chatRoleFamily();
      const grandma = family.people.find((person) => person.name === 'Grandma')!;
      const page = templatePage(inputFor(family, grandma)!);
      page.gifts[0].why = 'Cousin is buying for Mum, so choose something cozy.';
      expect(reasonsOf(page, family, grandma.id).some((reason) => reason.startsWith('Secrecy'))).toBe(true);
    });

    it('still fails a real pair leak involving the numbered role', () => {
      const family = chatRoleFamily();
      const mum = family.people.find((person) => person.name === 'Mum')!;
      const page = templatePage(inputFor(family, mum)!);
      page.gifts[0].why = 'Cousin 2 is buying for Grandma, so choose something cozy.';
      expect(reasonsOf(page, family, mum.id).some((reason) => reason.startsWith('Secrecy'))).toBe(true);
    });
  });

  describe('names', () => {
    it('fails a page that mentions someone outside the family', () => {
      const page = goodAdaPage();
      page.gifts[2].why = 'Your friend Marguerite says it is the best game ever.';
      expect(reasonsOf(page)).toContain('Names: not in the family list: Marguerite.');
    });

    it('fails a giftee name that is not in the family', () => {
      const page = goodAdaPage();
      page.gifteeName = 'Zed';
      page.greeting = 'Merry Christmas, Ada!';
      expect(reasonsOf(page).some((r) => r.startsWith('Names'))).toBe(true);
    });

    it('ignores capitalized words at the start of a sentence and common words', () => {
      const page = goodAdaPage();
      page.greeting = 'Merry Christmas, Ada! Happy holidays. Wrapping paper ready? You are Secret Santa for Bram.';
      expect(checkPage(page, ctx(fakeFamily())).ok).toBe(true);
    });
  });

  describe('memories', () => {
    it('fails a page with a made-up memory (unknown id)', () => {
      const page = goodAdaPage();
      page.memories.push({ memoryId: 'm-zzz', text: 'Remember when you and Bram won the ski race in Aspen?' });
      expect(reasonsOf(page)).toContain("Memory: memory card 3 cites a memory that doesn't exist.");
    });

    it('fails a page with a made-up memory hiding behind a real id', () => {
      const page = goodAdaPage();
      page.memories[0].text = 'Remember when you and Bram won the ski race and got trophies?';
      expect(reasonsOf(page).some((r) => r.startsWith("Memory: memory card 1 doesn't match"))).toBe(true);
    });

    it("fails a memory that doesn't involve this person", () => {
      const page = goodAdaPage();
      page.memories.push({ memoryId: 'm-d', text: 'Remember when Cleo sang karaoke until the neighbors knocked?' });
      expect(reasonsOf(page)).toContain("Memory: memory card 3 cites a memory that doesn't involve this person.");
    });

    it('fails a repeated memory', () => {
      const page = goodAdaPage();
      page.memories.push({ ...page.memories[0] });
      expect(reasonsOf(page)).toContain('Memory: memory card 3 repeats a memory.');
    });

    it('accepts a warm rephrasing that keeps the key words', () => {
      const page = goodAdaPage();
      page.memories[0].text = 'Remember the camping trip when you and Bram burned pancakes and still ate every bite?';
      expect(checkPage(page, ctx(fakeFamily())).ok).toBe(true);
    });

    it('extracts key words without stopwords and matches word forms', () => {
      expect([...keyWords('Remember when we burned the pancakes?')]).toEqual(['burn', 'pancak']);
      expect(keyWords('bake baked baking bakes')).toEqual(new Set(['bak']));
      expect(keyWords('pancake')).toEqual(keyWords('pancakes'));
    });
  });

  describe('budget', () => {
    it('fails a gift over budget', () => {
      const page = goodAdaPage();
      page.gifts[2].price = 75;
      expect(reasonsOf(page)).toContain('Budget: gift 3 costs $75, over the $50 budget.');
    });

    it('fails a gift with no price', () => {
      const page = goodAdaPage();
      page.gifts[0].price = Number.NaN;
      expect(reasonsOf(page)).toContain('Budget: gift 1 has no valid price.');
    });

    it('uses the gifter budget, not the giftee budget', () => {
      // Bram's budget is $20; his giftee Cleo picked $100.
      const family = fakeFamily();
      const page: Page = {
        greeting: 'Merry Christmas, Bram! You are the Secret Santa for Cleo.',
        gifteeName: 'Cleo',
        gifts: [
          { title: 'Charging cables', why: 'Cleo loves tech.', price: 16 },
          { title: 'Power bank', why: 'Keeps the phone alive.', price: 20 },
          { title: 'Wireless speaker', why: 'Music anywhere.', price: 45 },
        ],
        memories: [],
      };
      expect(reasonsOf(page, family, 'b')).toContain('Budget: gift 3 costs $45, over the $20 budget.');
    });
  });

  it('fails a page without exactly 3 gifts', () => {
    const page = goodAdaPage();
    page.gifts.pop();
    expect(reasonsOf(page)).toContain('Shape: page must have exactly 3 gift ideas.');
  });
});

describe('template generator passes the checker', () => {
  it('for every person in the fake family', () => {
    const family = fakeFamily();
    for (const p of family.people) {
      const input = inputFor(family, p)!;
      const page = templatePage(input);
      expect(checkPage(page, ctx(family, p.id))).toEqual({ ok: true });
      expect(page.memories.map((m) => m.memoryId).sort()).toEqual(
        family.memories.filter((m) => m.authorId === p.id || m.withId === p.id).map((m) => m.id).sort(),
      );
    }
  });

  it('with narrow likes and the lowest budget', () => {
    const family = fakeFamily();
    family.people[0].answers!.budget = 20;
    family.people[1].answers!.likes = ['Tech'];
    const page = templatePage(inputFor(family, family.people[0])!);
    expect(page.gifts).toHaveLength(3);
    expect(checkPage(page, ctx(family))).toEqual({ ok: true });
  });
});

describe('pairing', () => {
  it('draws a derangement covering everyone', () => {
    for (let n = 3; n <= 20; n++) {
      const ids = Array.from({ length: n }, (_, i) => `p${i}`);
      const pairs = drawCycle(ids);
      expect(new Set(Object.values(pairs)).size).toBe(n);
      for (const id of ids) expect(pairs[id]).not.toBe(id);
    }
  });

  it('inserts a late person changing only one giftee', () => {
    const people = ['A', 'B', 'C'].map((n, i) => makePerson(n, i));
    const pairs = drawCycle(people.map((p) => p.id));
    people.forEach((p) => (p.gifteeId = pairs[p.id]));
    const before = Object.fromEntries(people.map((p) => [p.id, p.gifteeId]));
    const late = makePerson('D', 3);
    const changed = insertIntoCycle(people, late, () => 1);
    const all = [...people, late];
    expect(changed).toBe(people[1].id);
    expect(people.filter((p) => p.gifteeId !== before[p.id]).map((p) => p.id)).toEqual([changed]);
    expect(new Set(all.map((p) => p.gifteeId)).size).toBe(4);
    for (const p of all) expect(p.gifteeId).not.toBe(p.id);
  });

  it('parses names and rejects bad lists', () => {
    expect(parseNames('ada, bram\ncleo')).toEqual({ names: ['Ada', 'Bram', 'Cleo'] });
    expect(parseNames('ada, bram')).toHaveProperty('error');
    expect(parseNames('ada, Ada, bram')).toHaveProperty('error');
    expect(parseNames(Array.from({ length: 21 }, (_, i) => `Kid${i}`).join(','))).toHaveProperty('error');
  });
});

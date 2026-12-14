import { describe, expect, it } from 'vitest';
import {
  REPEATABLE_ROLES,
  composeOneLiners,
  makePerson,
  nextRoleName,
  parseFreeReply,
  roleCount,
  seedFamily,
  selectionSummary,
} from '../app/compose-payload';
import { parseEntries } from '../lib/profile';

describe('nextRoleName', () => {
  it('returns the role for a first tap', () => {
    expect(nextRoleName('Cousin', [])).toBe('Cousin');
  });

  it('numbers repeats', () => {
    expect(nextRoleName('Cousin', ['Cousin'])).toBe('Cousin 2');
    expect(nextRoleName('Cousin', ['Cousin', 'Cousin 2'])).toBe('Cousin 3');
  });

  it('matches case-insensitively', () => {
    expect(nextRoleName('Mum', ['mum'])).toBe('Mum 2');
  });
});

describe('roleCount', () => {
  it('counts people tagged with a role', () => {
    const people = [
      makePerson('Cousin', { role: 'Cousin' }),
      makePerson('Cousin 2', { role: 'Cousin' }),
      makePerson('Mum', { role: 'Mum' }),
    ];
    expect(roleCount('Cousin', people)).toBe(2);
    expect(roleCount('Mum', people)).toBe(1);
    expect(roleCount('Dad', people)).toBe(0);
  });

  it('keeps counting after a rename, since the tag lives on the person', () => {
    expect(roleCount('Grandma', [makePerson('Gert', { role: 'Grandma' })])).toBe(1);
  });

  it('ignores untagged people with the same name', () => {
    expect(roleCount('Cousin', [makePerson('Cousin')])).toBe(0);
  });
});

describe('REPEATABLE_ROLES', () => {
  it('marks family-plural roles repeatable', () => {
    for (const r of ['Grandma', 'Grandpa', 'Aunt', 'Uncle', 'Cousin', 'Brother', 'Sister', 'Kids']) {
      expect(REPEATABLE_ROLES.has(r)).toBe(true);
    }
  });

  it('keeps one-of roles single', () => {
    for (const r of ['Mum', 'Dad', 'Partner']) {
      expect(REPEATABLE_ROLES.has(r)).toBe(false);
    }
  });
});

describe('selectionSummary', () => {
  it('lists single selections by role', () => {
    const people = [makePerson('Mum', { role: 'Mum' }), makePerson('Dad', { role: 'Dad' })];
    expect(selectionSummary(people)).toBe('Mum, Dad');
  });

  it('groups repeats with a count', () => {
    const people = [makePerson('Cousin', { role: 'Cousin' }), makePerson('Cousin 2', { role: 'Cousin' })];
    expect(selectionSummary(people)).toBe('Cousin ×2');
  });

  it('mixes roles and free-reply names in first-tap order', () => {
    const people = [
      makePerson('Mum', { role: 'Mum' }),
      makePerson('Leo'),
      makePerson('Cousin', { role: 'Cousin' }),
      makePerson('Cousin 2', { role: 'Cousin' }),
    ];
    expect(selectionSummary(people)).toBe('Mum, Leo, Cousin ×2');
  });

  it('stays empty for an empty list', () => {
    expect(selectionSummary([])).toBe('');
  });
});

describe('composeOneLiners', () => {
  it('writes one line per person with interests, diet and budget', () => {
    const out = composeOneLiners([
      makePerson('Mum', { interests: ['Baking'], diet: 'Vegetarian', budget: 50 }),
    ]);
    expect(out).toBe('Mum: Baking, vegetarian, $50');
  });

  it('omits the diet when none is picked', () => {
    const out = composeOneLiners([makePerson('Dad', { interests: ['Outdoors'], budget: 20 })]);
    expect(out).toBe('Dad: Outdoors, $20');
  });

  it('joins people with newlines', () => {
    const out = composeOneLiners([makePerson('Mum'), makePerson('Dad'), makePerson('Grandma')]);
    expect(out.split('\n')).toHaveLength(3);
  });

  it('skips blank names', () => {
    const out = composeOneLiners([makePerson('Mum'), makePerson('   '), makePerson('Dad')]);
    expect(out.split('\n')).toHaveLength(2);
  });

  it('produces payloads the factory validation accepts with role-only names', () => {
    const people = [makePerson('Mum'), makePerson('Dad'), makePerson('Cousin'), makePerson('Cousin 2')];
    const parsed = parseEntries(composeOneLiners(people));
    expect('error' in parsed).toBe(false);
    if (!('error' in parsed)) expect(parsed.entries.map((e) => e.name)).toEqual(['Mum', 'Dad', 'Cousin', 'Cousin 2']);
  });
});

describe('parseFreeReply', () => {
  it('returns null for empty input', () => {
    expect(parseFreeReply('   ')).toBeNull();
  });

  it('reads a leading capitalized name and maps the rest', () => {
    const r = parseFreeReply('Leo loves anime');
    expect(r?.name).toBe('Leo');
    expect(r?.interests).toEqual(['anime']);
  });

  it('maps known interests, diet and budget without a name', () => {
    const r = parseFreeReply('loves baking and gardening, vegetarian, $20');
    expect(r?.name).toBeUndefined();
    expect(r?.interests).toEqual(['Baking', 'Gardening']);
    expect(r?.diet).toBe('Vegetarian');
    expect(r?.budget).toBe(20);
  });

  it('snaps budgets to the nearest option', () => {
    expect(parseFreeReply('$30')?.budget).toBe(20);
    expect(parseFreeReply('$90')?.budget).toBe(100);
  });

  it('does not treat a known option as a name', () => {
    expect(parseFreeReply('Baking')?.name).toBeUndefined();
  });
});

describe('seedFamily', () => {
  it('has eight uniquely named people that pass factory validation', () => {
    const people = seedFamily();
    expect(people).toHaveLength(8);
    expect(new Set(people.map((p) => p.name)).size).toBe(8);
    const parsed = parseEntries(composeOneLiners(people));
    expect('error' in parsed).toBe(false);
  });
});

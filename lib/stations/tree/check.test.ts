import { describe, expect, it, vi } from 'vitest';
import { newFamily } from '../../family';
import { applyProfile } from '../../profile';
import { checkTree } from './check';
import { generateTree } from './generate';
import { treeInput } from './input';

function fixture() {
  const family = newFamily(['Rowan', 'Alex', 'Sam'], () => 0);
  applyProfile(family, family.people[0], 'cousin, loves family history');
  applyProfile(family, family.people[1], 'grandma, loves jazz');
  const personId = family.people[0].id;
  const input = treeInput(family, personId)!;
  return { input, ctx: { family, personId } };
}

describe('checkTree', () => {
  it('accepts the offline tree with every person and exactly the recorded roles', async () => {
    const { input, ctx } = fixture();
    const [rowan, alex, sam] = ctx.family.people;
    expect(input).toEqual({
      centerId: rowan.id,
      members: [
        { id: rowan.id, name: 'Rowan', relation: 'Cousin' },
        { id: alex.id, name: 'Alex', relation: 'Grandparent' },
        { id: sam.id, name: 'Sam', relation: null },
      ],
    });
    vi.stubEnv('FAMILY_SANTA_GENERATOR', 'template');
    try {
      expect(checkTree(await generateTree(input, []), ctx)).toEqual({ ok: true });
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it.each([
    ['an omitted family member', (data) => { data.members.pop(); }],
    ['an outsider', (data) => { data.members.push({ id: 'outsider', name: 'Lee', relation: null }); }],
    ['a duplicate', (data) => { data.members.push(data.members[0]); }],
    ['a renamed member', (data) => { data.members[1].name = 'Lee'; }],
    ['a fabricated relation', (data) => { data.members[2].relation = 'Parent'; }],
    ['an omitted recorded relation', (data) => { data.members[1].relation = null; }],
    ['the wrong center', (data) => { data.centerId = data.members[1].id; }],
    ['an extra pairing field', (data) => { Object.assign(data.members[0], { gifteeId: data.members[1].id }); }],
  ] satisfies [string, (data: NonNullable<ReturnType<typeof treeInput>>) => void][])('rejects %s', (_, change) => {
    const { input, ctx } = fixture();
    change(input);
    expect(checkTree(input, ctx)).toMatchObject({ ok: false });
  });
});

import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newFamily } from '../lib/family';
import { claimFamilyInvite, familyLinkPeople, resetFamilyInvite, returningInvite } from '../lib/family-link';
import { createFamily, getByPersonToken, updateFamily } from '../lib/store';

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'family-link-'));
  vi.stubEnv('DATA_DIR', dir);
  vi.stubEnv('BLOB_READ_WRITE_TOKEN', undefined);
  vi.stubEnv('BLOB_STORE_ID', undefined);
});

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(dir, { recursive: true, force: true });
});

async function family(approved = true) {
  const f = newFamily(['Ada', 'Bram', 'Cleo']);
  f.approved = approved;
  await createFamily(f);
  return f;
}

describe('family link', () => {
  it('only shows names after approval, without private invite tokens', async () => {
    const f = await family(false);
    expect(await familyLinkPeople(f)).toEqual([]);
    expect(await claimFamilyInvite(f.id, f.people[0].id)).toEqual({ status: 'closed' });
    const approved = await updateFamily(f.id, (current) => { current.approved = true; });
    expect(await familyLinkPeople(approved)).toEqual(f.people.map(({ id, name }) => ({ id, name, taken: false })));
    expect(await claimFamilyInvite(f.id, f.people[0].token)).toEqual({ status: 'unknown' });
  });

  it('claims exactly once under concurrent attempts and remembers only the winning cookie', async () => {
    const f = await family();
    const [ada, bram] = f.people;
    const attempts = await Promise.all(Array.from({ length: 6 }, () => claimFamilyInvite(f.id, ada.id)));
    expect(attempts.filter((r) => r.status === 'taken')).toHaveLength(5);
    const winner = attempts.find((r) => r.status === 'claimed');
    if (!winner) throw new Error('Nobody claimed the invite');
    expect(winner.token).toBe(ada.token);
    expect(winner.cookie).not.toContain(ada.token);
    expect(await returningInvite(f, winner.cookie)).toBe(ada.token);
    expect(await returningInvite(f)).toBeNull();
    expect(await returningInvite(f, winner.cookie.replace(/\.[^.]+$/, `.${'A'.repeat(43)}`))).toBeNull();
    expect(await returningInvite(f, winner.cookie.replace(ada.id, bram.id))).toBeNull();
    expect(await returningInvite(await family(), winner.cookie)).toBeNull();
    expect(await claimFamilyInvite(f.id, bram.id, winner.cookie)).toEqual({ status: 'returning', token: ada.token });
    expect((await familyLinkPeople(f)).map((p) => p.taken)).toEqual([true, false, false]);
    const hidden = await updateFamily(f.id, (current) => { current.approved = false; });
    expect(await returningInvite(hidden, winner.cookie)).toBeNull();
  });

  it('resets only the organizer’s chosen claim and rejects old cookies after a new claim', async () => {
    const f = await family();
    const [ada, bram] = f.people;
    const old = await claimFamilyInvite(f.id, ada.id);
    const other = await claimFamilyInvite(f.id, bram.id);
    if (old.status !== 'claimed' || other.status !== 'claimed') throw new Error('Expected two claims');
    expect(await resetFamilyInvite(ada.token, ada.id)).toBe(false);
    expect(await returningInvite(f, old.cookie)).toBe(ada.token);
    expect(await resetFamilyInvite(f.orgToken, ada.id)).toBe(true);
    expect(await returningInvite(f, old.cookie)).toBeNull();
    expect((await familyLinkPeople(f)).map((p) => p.taken)).toEqual([false, true, false]);
    const next = await claimFamilyInvite(f.id, ada.id);
    if (next.status !== 'claimed') throw new Error('Expected reset to free the name');
    expect(await returningInvite(f, next.cookie)).toBe(ada.token);
    expect(await returningInvite(f, old.cookie)).toBeNull();
    expect(await returningInvite(f, other.cookie)).toBe(bram.token);
    expect((await getByPersonToken(ada.token))?.person.id).toBe(ada.id);
  });
});

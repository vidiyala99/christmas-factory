import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { clearFamilyClaim, createFamilyClaim, getFamily, getFamilyByOrgToken, getFamilyClaim } from './store';
import type { Family } from './types';

function sign(family: Family, payload: string): string {
  // The organizer key is already a durable, private, per-family credential.
  return createHmac('sha256', family.orgToken).update(`family-link:v1:${family.id}:${payload}`).digest('base64url');
}

export async function familyLinkPeople(family: Family) {
  if (!family.approved) return [];
  return Promise.all(family.people.map(async ({ id, name }) => ({
    id,
    name,
    taken: (await getFamilyClaim(family.id, id)) !== null,
  })));
}

export async function returningInvite(family: Family, cookie?: string): Promise<string | null> {
  if (!family.approved || !cookie) return null;
  const match = /^([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{24})\.([A-Za-z0-9_-]{43})$/.exec(cookie);
  if (!match) return null;
  const [, personId, nonce, signature] = match;
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(sign(family, `${personId}.${nonce}`)))) return null;
  const person = family.people.find((p) => p.id === personId);
  if (!person || (await getFamilyClaim(family.id, personId)) !== nonce) return null;
  return person.token;
}

type ClaimResult =
  | { status: 'claimed'; cookie: string; token: string }
  | { status: 'returning'; token: string }
  | { status: 'closed' | 'taken' | 'unknown' };

export async function claimFamilyInvite(familyId: string, personId: string, cookie?: string): Promise<ClaimResult> {
  const family = await getFamily(familyId);
  if (!family?.approved) return { status: 'closed' };
  const token = await returningInvite(family, cookie);
  if (token) return { status: 'returning', token };
  const person = family.people.find((p) => p.id === personId);
  if (!person) return { status: 'unknown' };
  const nonce = randomBytes(18).toString('base64url');
  if (!(await createFamilyClaim(family.id, person.id, nonce))) return { status: 'taken' };
  const payload = `${person.id}.${nonce}`;
  return { status: 'claimed', cookie: `${payload}.${sign(family, payload)}`, token: person.token };
}

export async function resetFamilyInvite(orgToken: string, personId: string): Promise<boolean> {
  const family = await getFamilyByOrgToken(orgToken);
  if (!family?.people.some((p) => p.id === personId)) return false;
  await clearFamilyClaim(family.id, personId);
  return true;
}

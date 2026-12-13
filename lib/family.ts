import { randomBytes, randomInt } from 'node:crypto';
import { MAX_PEOPLE, MIN_PEOPLE, type Family, type Person } from './types';

export type Rand = (maxExclusive: number) => number;
const defaultRand: Rand = (max) => randomInt(max);

/** 16-char URL-safe random token. */
export function newToken(): string {
  return randomBytes(12).toString('base64url');
}

export const TOKEN_RE = /^[A-Za-z0-9_-]{16}$/;

export function cleanName(raw: string): string {
  return raw
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

export function parseNames(raw: string): { names: string[] } | { error: string } {
  const names = raw
    .split(/[,\n\r]+/)
    .map(cleanName)
    .filter(Boolean);
  if (names.length < MIN_PEOPLE) return { error: `Add at least ${MIN_PEOPLE} people.` };
  if (names.length > MAX_PEOPLE) return { error: `At most ${MAX_PEOPLE} people, please.` };
  const err = validateNameList(names);
  return err ? { error: err } : { names };
}

export function validateNameList(names: string[]): string | null {
  const seen = new Set<string>();
  for (const n of names) {
    if (n.length > 40) return `"${n.slice(0, 20)}…" is too long (40 characters max).`;
    if (!/\p{L}/u.test(n)) return `"${n}" doesn't look like a name.`;
    const key = n.toLowerCase();
    if (seen.has(key)) return `"${n}" is listed twice. Add a last initial to tell them apart.`;
    seen.add(key);
  }
  return null;
}

function shuffle<T>(items: T[], rand: Rand): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Draws pairs as one random cycle (each person gives to the next), which is always a
 * derangement for 2+ people. Returns giver id -> giftee id.
 */
export function drawCycle(ids: string[], rand: Rand = defaultRand): Record<string, string> {
  if (ids.length < 2) throw new Error('Need at least 2 people to draw pairs');
  const order = shuffle(ids, rand);
  const pairs: Record<string, string> = {};
  order.forEach((id, i) => {
    pairs[id] = order[(i + 1) % order.length];
  });
  return pairs;
}

/**
 * Inserts a new person into the existing cycle after a random giver: A -> B becomes
 * A -> new -> B. Only A's giftee changes. Returns A's id.
 */
export function insertIntoCycle(people: Person[], newPerson: Person, rand: Rand = defaultRand): string {
  const giver = people[rand(people.length)];
  newPerson.gifteeId = giver.gifteeId;
  giver.gifteeId = newPerson.id;
  return giver.id;
}

export function makePerson(name: string, index: number): Person {
  return { id: `p${index}-${newToken().slice(0, 6)}`, name, token: newToken(), gifteeId: '', status: 'waiting' };
}

export function newFamily(names: string[], rand: Rand = defaultRand): Family {
  const people = names.map((n, i) => makePerson(n, i));
  const pairs = drawCycle(
    people.map((p) => p.id),
    rand,
  );
  for (const p of people) p.gifteeId = pairs[p.id];
  return {
    id: newToken(),
    orgToken: newToken(),
    createdAt: new Date().toISOString(),
    approved: false,
    people,
    memories: [],
  };
}

export function personById(family: Family, id: string): Person | undefined {
  return family.people.find((p) => p.id === id);
}

export function gifterOf(family: Family, id: string): Person | undefined {
  return family.people.find((p) => p.gifteeId === id);
}

export function memoryIdFor(authorId: string): string {
  return `m-${authorId}`;
}

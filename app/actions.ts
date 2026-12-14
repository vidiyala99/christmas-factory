'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { insertIntoCycle, makePerson, memoryIdFor, newFamily, validateNameList, cleanName } from '@/lib/family';
import { affectedBy, rebuild } from '@/lib/factory';
import { parseAdditions } from '@/lib/additions';
import { appendEngagement } from '@/lib/engagement';
import { applyProfile, parseEntries } from '@/lib/profile';
import { stationById } from '@/lib/stations';
import { createFamily, getByPersonToken, getFamilyByOrgToken, registerToken, updateFamily } from '@/lib/store';
import { BUDGETS, LIKES, MAX_MEMORY_CHARS, MAX_PEOPLE, type Budget, type Like } from '@/lib/types';

export type FormState = { error?: string; ok?: string };

export async function createFamilyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseEntries(String(formData.get('names') ?? ''));
  if ('error' in parsed) return { error: parsed.error };
  const family = newFamily(parsed.entries.map((e) => e.name));
  family.people.forEach((p, i) => applyProfile(family, p, parsed.entries[i].line));
  await createFamily(family);
  await rebuild(family.id, family.people.map((p) => p.id), 'Invites built from your notes');
  redirect(`/o/${family.orgToken}`);
}

export async function submitAnswersAction(token: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const found = await getByPersonToken(token);
  if (!found) return { error: 'This link is not valid.' };
  const { family, person } = found;

  const likes = formData.getAll('likes').map(String).filter((l): l is Like => (LIKES as readonly string[]).includes(l));
  if (likes.length === 0) return { error: 'Pick at least one thing you would love.' };

  const words = String(formData.get('words') ?? '').replace(/\s+/g, ' ').trim();
  if (words.split(' ').filter(Boolean).length > 3 || words.length > 40) {
    return { error: 'Keep it to 3 words.' };
  }

  const budget = Number(formData.get('budget')) as Budget;
  if (!BUDGETS.includes(budget)) return { error: 'Pick a budget.' };

  const memoryText = String(formData.get('memory') ?? '').replace(/\s+/g, ' ').trim();
  const withId = String(formData.get('withId') ?? '');
  if (memoryText.length > MAX_MEMORY_CHARS) return { error: `Memories are ${MAX_MEMORY_CHARS} characters max.` };
  if (memoryText && !family.people.some((p) => p.id === withId && p.id !== person.id)) {
    return { error: 'Pick who the memory is with.' };
  }

  let previousWithId: string | undefined;
  const updated = await updateFamily(family.id, (f) => {
    const me = f.people.find((p) => p.id === person.id);
    if (!me) throw new Error('Person not found');
    me.answers = { likes, words, budget, answeredAt: new Date().toISOString() };
    if (me.status === 'waiting') me.status = 'answered';
    const id = memoryIdFor(me.id);
    previousWithId = f.memories.find((m) => m.id === id)?.withId;
    f.memories = f.memories.filter((m) => m.id !== id);
    if (memoryText) f.memories.push({ id, authorId: me.id, withId, text: memoryText });
  });

  await rebuild(family.id, affectedBy(updated, person.id, previousWithId));
  revalidatePath(`/p/${token}`);
  revalidatePath(`/o/${family.orgToken}`);
  redirect(`/p/${token}?thanks=1`);
}

export async function approveAction(orgToken: string): Promise<void> {
  const family = await getFamilyByOrgToken(orgToken);
  if (!family) return;
  await updateFamily(family.id, (f) => {
    f.approved = true;
  });
  revalidatePath(`/o/${orgToken}`);
}

export async function hideAction(orgToken: string): Promise<void> {
  const family = await getFamilyByOrgToken(orgToken);
  if (!family) return;
  await updateFamily(family.id, (f) => {
    f.approved = false;
  });
  revalidatePath(`/o/${orgToken}`);
}

export async function addPersonAction(orgToken: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const family = await getFamilyByOrgToken(orgToken);
  if (!family) return { error: 'This organizer link is not valid.' };
  const raw = String(formData.get('name') ?? '');
  const colon = raw.indexOf(':');
  const name = cleanName(colon === -1 ? raw : raw.slice(0, colon));
  const line = colon === -1 ? '' : raw.slice(colon + 1).replace(/\s+/g, ' ').trim();
  if (!name) return { error: 'Type a name.' };
  if (line.length > 400) return { error: 'Keep the line under 400 characters.' };
  if (family.people.length >= MAX_PEOPLE) return { error: `At most ${MAX_PEOPLE} people, please.` };
  const err = validateNameList([...family.people.map((p) => p.name), name]);
  if (err) return { error: err };

  let giverId = '';
  let newId = '';
  await updateFamily(family.id, async (f) => {
    const person = makePerson(name, f.people.length);
    giverId = insertIntoCycle(f.people, person);
    f.people.push(person);
    applyProfile(f, person, line);
    newId = person.id;
    await registerToken(person.token, { familyId: f.id, kind: 'person', personId: person.id });
  });

  // Only the person who now gives to the newcomer has a new giftee; everyone else is untouched.
  // Without a line, the newcomer's own invite is built once they answer.
  await rebuild(family.id, [giverId, newId], `${name} joined`);
  revalidatePath(`/o/${orgToken}`);
  return { ok: `${name} is in. Only the invites their arrival touches were rebuilt; everyone else keeps theirs.` };
}

/** Server Actions queue behind additions and RSVP per client, preventing stale open-event overwrites. */
export async function recordEngagementAction(token: string, section: string): Promise<void> {
  const found = await getByPersonToken(token);
  if (!found) return;
  const { family, person } = found;
  if (section !== 'invite' && section !== 'answer') {
    const station = stationById(section);
    if (!station || !family.approved || person.stations?.[section]?.status !== 'ready') return;
  }
  if (section === 'invite' && (!family.approved || person.status !== 'ready')) return;

  await updateFamily(family.id, (current) => {
    const me = current.people.find((p) => p.id === person.id);
    if (me) appendEngagement(me, { kind: 'open', section, at: new Date().toISOString() });
  });
}

export async function addToInviteAction(token: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const found = await getByPersonToken(token);
  if (!found) return { error: 'This link is not valid.' };
  const parsed = parseAdditions(formData);
  if ('error' in parsed) return { error: parsed.error };

  const updatedAt = new Date().toISOString();
  await updateFamily(found.family.id, (family) => {
    const me = family.people.find((p) => p.id === found.person.id);
    if (!me) return;
    me.selfReported = { ...parsed.data, updatedAt };
    appendEngagement(me, { kind: 'addition', at: updatedAt });
  });
  revalidatePath(`/p/${token}`);
  revalidatePath(`/p/${token}/answer`);
  revalidatePath(`/o/${found.family.orgToken}`);
  redirect(`/p/${token}?open=1&added=1#invite-contents`);
}

export async function rsvpAction(token: string): Promise<void> {
  const found = await getByPersonToken(token);
  if (!found) return;
  await updateFamily(found.family.id, (f) => {
    const me = f.people.find((p) => p.id === found.person.id);
    if (me && me.rsvp !== 'yes') {
      me.rsvp = 'yes';
      appendEngagement(me, { kind: 'rsvp', at: new Date().toISOString() });
    }
  });
  revalidatePath(`/p/${token}`);
  revalidatePath(`/o/${found.family.orgToken}`);
}

export async function rebuildBlockedAction(orgToken: string): Promise<void> {
  const family = await getFamilyByOrgToken(orgToken);
  if (!family) return;
  const ids = family.people.filter((p) => p.status === 'blocked').map((p) => p.id);
  if (ids.length) await rebuild(family.id, ids, 'Retried blocked pages');
  revalidatePath(`/o/${orgToken}`);
}

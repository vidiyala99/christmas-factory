import { checkPage } from './check';
import { gifterOf, personById } from './family';
import { generatePage, type GenerateInput } from './generate';
import { getFamily, updateFamily } from './store';
import type { Family, GeneratorKind, Page, Person, PersonStatus } from './types';

/** Builds the generator input for one person from only the data their page may use. */
export function inputFor(family: Family, person: Person): GenerateInput | null {
  const giftee = personById(family, person.gifteeId);
  if (!giftee || !person.answers || !giftee.answers) return null;
  const nameOf = (id: string) => personById(family, id)?.name ?? '';
  return {
    name: person.name,
    gifteeName: giftee.name,
    gifteeLikes: giftee.answers.likes,
    gifteeWords: giftee.answers.words,
    budget: person.answers.budget,
    memories: family.memories
      .filter((m) => m.authorId === person.id || m.withId === person.id)
      .filter((m) => nameOf(m.authorId) && nameOf(m.withId))
      .map((m) => ({ id: m.id, author: nameOf(m.authorId), withName: nameOf(m.withId), text: m.text })),
  };
}

export type BuildResult = {
  personId: string;
  /** Snapshot of the inputs the page was built from; stale results are discarded. */
  inputKey: string;
  status: PersonStatus;
  page?: Page;
  blockReasons?: string[];
  generator?: GeneratorKind;
  attempts: number;
  builtAt: string;
};

function inputKey(family: Family, person: Person): string {
  return JSON.stringify([person.gifteeId, inputFor(family, person)]);
}

/**
 * Generates and checks one person's page without touching the store.
 * Fails once -> regenerate with the reasons appended; fails twice -> blocked.
 */
export async function buildPage(family: Family, personId: string): Promise<BuildResult | null> {
  const person = personById(family, personId);
  if (!person) return null;
  const base = { personId, inputKey: inputKey(family, person), builtAt: new Date().toISOString() };
  const input = inputFor(family, person);
  if (!input) return { ...base, status: person.answers ? 'answered' : 'waiting', attempts: 0 };

  let feedback: string[] = [];
  let generator: GeneratorKind = 'template';
  for (let attempt = 1; attempt <= 2; attempt++) {
    const result = await generatePage(input, feedback);
    generator = result.generator;
    const check = checkPage(result.page, { family, personId });
    if (check.ok) return { ...base, status: 'ready', page: result.page, generator, attempts: attempt };
    feedback = check.reasons;
  }
  return { ...base, status: 'blocked', blockReasons: feedback, generator, attempts: 2 };
}

/** Applies a build result if the person's inputs haven't changed since it started. */
export function applyBuild(family: Family, result: BuildResult): boolean {
  const person = personById(family, result.personId);
  if (!person || inputKey(family, person) !== result.inputKey) return false;
  person.status = result.status;
  person.page = result.page;
  person.blockReasons = result.blockReasons;
  person.generator = result.generator;
  person.builtAt = result.builtAt;
  return true;
}

/**
 * Rebuilds the given people's pages: generation runs on a snapshot outside the family lock,
 * then results are applied under the lock. Returns the ids whose pages were rebuilt.
 */
export async function rebuild(familyId: string, ids: Iterable<string>, reason?: string): Promise<string[]> {
  const snapshot = await getFamily(familyId);
  if (!snapshot) return [];
  const unique = [...new Set(ids)].filter((id) => personById(snapshot, id));
  const results = (await Promise.all(unique.map((id) => buildPage(snapshot, id)))).filter(
    (r): r is BuildResult => r !== null,
  );
  let applied: string[] = [];
  await updateFamily(familyId, (family) => {
    applied = results.filter((r) => applyBuild(family, r)).map((r) => r.personId);
    if (reason) family.lastRebuild = { at: new Date().toISOString(), reason, rebuilt: applied };
  });
  return applied;
}

/** Pages that can change when this person's answers or memory change. */
export function affectedBy(family: Family, personId: string, previousWithId?: string): string[] {
  const ids = [personId];
  const gifter = gifterOf(family, personId);
  if (gifter) ids.push(gifter.id);
  const memory = family.memories.find((m) => m.authorId === personId);
  if (memory) ids.push(memory.withId);
  if (previousWithId) ids.push(previousWithId);
  return ids;
}

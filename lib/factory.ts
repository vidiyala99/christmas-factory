import { checkPage } from './check';
import { gifterOf, personById } from './family';
import { generatePage, type GenerateInput } from './generate';
import type { Family, Person } from './types';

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

/**
 * Generates and checks one person's page, mutating the person in place.
 * Fails once -> regenerate with the reasons; fails twice -> blocked.
 */
export async function buildPerson(family: Family, personId: string): Promise<void> {
  const person = personById(family, personId);
  if (!person) return;
  const input = inputFor(family, person);
  if (!input) {
    person.status = person.answers ? 'answered' : 'waiting';
    person.page = undefined;
    person.blockReasons = undefined;
    return;
  }

  let feedback: string[] = [];
  for (let attempt = 1; attempt <= 2; attempt++) {
    const { page, generator } = await generatePage(input, feedback);
    const result = checkPage(page, { family, personId });
    person.generator = generator;
    person.builtAt = new Date().toISOString();
    if (result.ok) {
      person.page = page;
      person.status = 'ready';
      person.blockReasons = undefined;
      return;
    }
    feedback = result.reasons;
  }
  person.page = undefined;
  person.status = 'blocked';
  person.blockReasons = feedback;
}

export async function buildMany(family: Family, ids: Iterable<string>): Promise<string[]> {
  const unique = [...new Set(ids)].filter((id) => personById(family, id));
  await Promise.all(unique.map((id) => buildPerson(family, id)));
  return unique;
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

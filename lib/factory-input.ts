import { personById } from './family';
import type { GenerateInput } from './generate';
import { ORGANIZER_ID, type Family, type Person } from './types';

/** Builds the Secret Santa input for one person from only the data their page may use. */
export function inputFor(family: Family, person: Person): GenerateInput | null {
  const giftee = personById(family, person.gifteeId);
  if (!giftee || !person.answers || !giftee.answers) return null;
  const nameOf = (id: string) => (id === ORGANIZER_ID ? 'the organizer' : (personById(family, id)?.name ?? ''));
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

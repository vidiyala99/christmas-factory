import { interestsOf, leadFor } from './lead';
import { STATIONS } from './stations';
import type { Station } from './stations/types';
import type { Family, Like, Person } from './types';

function typedInterests(person: Person): string[] {
  const text = person.selfReported?.interests ?? '';
  return text.split(/[,;\n]+|\s+(?:and|&)\s+/i).map((x) => x.trim().toLowerCase()).filter(Boolean);
}

/** The recipient's explicit interest signals, without any organizer-supplied guesses. */
export function selfInterestSignals(person: Person): { likes: Like[]; interests: string[] } {
  return {
    likes: person.selfReported?.likes ?? [],
    interests: typedInterests(person),
  };
}

export function hasSelfInterests(person: Person): boolean {
  const { likes, interests } = selfInterestSignals(person);
  return likes.length > 0 || interests.length > 0;
}

export function personalizationInterestsOf(family: Family, person: Person): string[] {
  if (!hasSelfInterests(person)) return interestsOf(family, person.id);
  const { likes, interests } = selfInterestSignals(person);
  return [...new Set([...interests, ...likes.map((x) => x.toLowerCase())])];
}

/**
 * Reuses the existing station scoring against a ranking-only view containing just the
 * recipient's own interests. Stored organizer profiles and Secret Santa answers are untouched.
 */
export function personalizedLeadFor(family: Family, person: Person, stations: Station[]): string | undefined {
  if (!hasSelfInterests(person)) return leadFor(family, person.id, stations);
  const { likes, interests } = selfInterestSignals(person);
  const rankedPerson: Person = {
    ...person,
    profile: {
      line: '',
      likes,
      interests: [...new Set([...interests, ...likes.map((x) => x.toLowerCase())])],
      budget: person.profile?.budget ?? 50,
      diet: [],
    },
    answers: {
      likes,
      words: '',
      budget: person.answers?.budget ?? 50,
      answeredAt: person.selfReported!.updatedAt,
    },
  };
  const rankedFamily = { ...family, people: family.people.map((p) => p.id === person.id ? rankedPerson : p) };
  return leadFor(rankedFamily, person.id, stations);
}

/** The lead across stations currently ready for display, including recipient re-ranking. */
export function currentLead(family: Family, person: Person): string | undefined {
  if (!hasSelfInterests(person)) return person.lead;
  const ready = STATIONS.filter((station) => person.stations?.[station.id]?.status === 'ready');
  return personalizedLeadFor(family, person, ready) ?? person.lead;
}

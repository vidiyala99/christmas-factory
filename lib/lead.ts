import { personById } from './family';
import type { Station } from './stations/types';
import type { Family } from './types';

function stem(word: string): string {
  return word.toLowerCase().replace(/(ing|ers|er|es|s)$/, '').replace(/e$/, '');
}

/** Lowercase interests and likes for one person, most specific first. */
export function interestsOf(family: Family, personId: string): string[] {
  const p = personById(family, personId);
  if (!p) return [];
  const all = [...(p.profile?.interests ?? []), ...(p.profile?.likes ?? []), ...(p.answers?.likes ?? [])];
  return [...new Set(all.map((x) => x.toLowerCase()))];
}

/** How many of the person's interests one of the station's tags matches (by word stem). */
export function tagScore(tags: string[], interests: string[]): number {
  const tagStems = tags.flatMap((t) => t.toLowerCase().split(/\s+/)).map(stem);
  return interests.filter((i) => i.split(/\s+/).map(stem).some((w) => tagStems.includes(w))).length;
}

/**
 * The station this person's invite opens with: the best interest match, ties going to the
 * earlier station in the list (santa first).
 */
export function leadFor(family: Family, personId: string, stations: Station[]): string | undefined {
  const interests = interestsOf(family, personId);
  let best: { id: string; score: number } | undefined;
  for (const s of stations) {
    const score = s.relevance ? s.relevance(family, personId) : tagScore(s.tags, interests);
    if (!best || score > best.score) best = { id: s.id, score };
  }
  return best?.id;
}

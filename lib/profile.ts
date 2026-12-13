import { cleanName, validateNameList } from './family';
import {
  BUDGETS,
  MAX_PEOPLE,
  MIN_PEOPLE,
  ORGANIZER_ID,
  type Answers,
  type Budget,
  type Family,
  type Person,
  type Diet,
  type Like,
  type Profile,
  type Relation,
} from './types';

export type Entry = { name: string; line: string };

/**
 * Organizer input: one person per line, "Name: what you know about them". A line with no colon is a
 * bare name. A single line without colons is also read as comma-separated names.
 */
export function parseEntries(raw: string): { entries: Entry[] } | { error: string } {
  const lines = raw
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const rows = lines.length === 1 && !lines[0].includes(':') ? lines[0].split(',') : lines;
  const entries = rows
    .map((row) => {
      const i = row.indexOf(':');
      const name = cleanName(i === -1 ? row : row.slice(0, i));
      const line = i === -1 ? '' : row.slice(i + 1).replace(/\s+/g, ' ').trim();
      return { name, line };
    })
    .filter((e) => e.name);
  if (entries.length < MIN_PEOPLE) return { error: `Add at least ${MIN_PEOPLE} people.` };
  if (entries.length > MAX_PEOPLE) return { error: `At most ${MAX_PEOPLE} people, please.` };
  const err = validateNameList(entries.map((e) => e.name));
  if (err) return { error: err };
  const long = entries.find((e) => e.line.length > 400);
  if (long) return { error: `Keep ${long.name}'s line under 400 characters.` };
  return { entries };
}

const DIET_WORDS: [RegExp, Diet][] = [
  [/\bvegan\b/, 'Vegan'],
  [/\bvegetarian|veggie\b/, 'Vegetarian'],
  [/\bgluten|coeliac|celiac\b/, 'Gluten-free'],
  [/\b(nut|nuts|peanut|peanuts)\b/, 'Nut allergy'],
  [/\b(dairy|lactose)\b/, 'Dairy-free'],
  [/\begg(s)?\s+allerg|allergic to eggs?\b/, 'Egg allergy'],
];

const RELATION_WORDS: [RegExp, Relation][] = [
  [/\b(grandma|grandpa|granny|grandad|grandfather|grandmother|nana|papa|grandparent)\b/, 'Grandparent'],
  [/\b(mum|mom|mother|dad|father|parent)\b/, 'Parent'],
  [/\b(sister|brother|sibling|sis|bro)\b/, 'Sibling'],
  [/\b(son|daughter|kid|child)\b/, 'Child'],
  [/\bcousin\b/, 'Cousin'],
  [/\b(wife|husband|partner|girlfriend|boyfriend|fiancee?)\b/, 'Partner'],
  [/\b(aunt|auntie|uncle)\b/, 'Aunt/Uncle'],
  [/\bin-law|in law\b/, 'In-law'],
  [/\bfriend\b/, 'Friend'],
];

const LIKE_WORDS: [RegExp, Like][] = [
  [/\b(book|books|read|reading|poetry|poems|novels?)\b/, 'Books'],
  [/\b(bak\w*|cook\w*|food|kitchen|recipes?|chef)\b/, 'Cooking'],
  [/\b(game|games|gaming|chess|puzzles?|cards)\b/, 'Games'],
  [/\b(tech|gadgets?|computers?|coding|code|robots?)\b/, 'Tech'],
  [/\b(music|jazz|records?|vinyl|sing\w*|guitar|piano|concerts?|band)\b/, 'Music'],
  [/\b(hik\w*|outdoors?|football|soccer|sports?|running|camp\w*|garden\w*|fishing|ski\w*|climb\w*)\b/, 'Outdoors'],
  [/\b(art|paint\w*|draw\w*|sketch\w*|anime|manga|knit\w*|craft\w*|pottery|photos?|photography)\b/, 'Art'],
  [/\b(cozy|cosy|tea|blankets?|candles?|naps?|slippers)\b/, 'Cozy stuff'],
];

const LEAD_VERBS = /^(loves?|likes?|enjoys?|adores?|really into|into|obsessed with|big fan of|fan of|crazy about|mad about)\s+/i;
const MEMORY_START = /^(remember\s+when|remember|the time|that time|once|always|never forget)\b/i;
const DISH = /^(makes|cooks|bakes)\s+(the\s+best\s+|great\s+|amazing\s+|a\s+mean\s+)?(.+)$|^(favou?rite\s+dish|signature\s+dish)\s*(is|:)?\s*(.+)$/i;

function budgetFrom(text: string): Budget | undefined {
  const m = text.match(/\$\s?(\d{1,4})/);
  if (!m) return undefined;
  const value = Number(m[1]);
  const fits = BUDGETS.filter((b) => b <= value);
  return fits.length ? fits[fits.length - 1] : BUDGETS[0];
}

/**
 * Turns the organizer's line about one person into a profile. Deterministic: every field is
 * copied from the line, nothing is inferred beyond keyword matches.
 */
export function parseProfile(line: string): Profile {
  const text = line.trim();
  const lower = text.toLowerCase();
  const profile: Profile = { line: text, likes: [], interests: [], budget: budgetFrom(text) ?? 50, diet: [] };

  for (const [re, diet] of DIET_WORDS) if (re.test(lower) && !profile.diet.includes(diet)) profile.diet.push(diet);
  if (profile.diet.includes('Vegan')) profile.diet = profile.diet.filter((d) => d !== 'Vegetarian');

  for (const raw of text.split(/[,;]+/)) {
    const seg = raw.trim();
    if (!seg) continue;
    const segLower = seg.toLowerCase();
    if (/\$\s?\d/.test(seg)) continue;
    if (MEMORY_START.test(seg)) {
      profile.memory ??= seg[0].toUpperCase() + seg.slice(1);
      continue;
    }
    const dish = seg.match(DISH);
    if (dish) {
      profile.dish ??= (dish[3] ?? dish[6] ?? '').trim().toLowerCase();
      continue;
    }
    const relation = RELATION_WORDS.find(([re]) => re.test(segLower));
    if (relation && segLower.split(/\s+/).length <= 3 && !LEAD_VERBS.test(seg)) {
      profile.relation ??= relation[1];
      continue;
    }
    if (DIET_WORDS.some(([re]) => re.test(segLower)) && !LEAD_VERBS.test(seg)) continue;
    for (const part of seg.replace(LEAD_VERBS, '').split(/\s+(?:and|&)\s+/i)) {
      const interest = part.trim().toLowerCase().replace(/[.!?]+$/, '');
      if (!interest || interest.split(/\s+/).length > 4 || profile.interests.includes(interest)) continue;
      profile.interests.push(interest);
    }
  }

  for (const source of [...profile.interests, profile.dish ?? '']) {
    for (const [re, like] of LIKE_WORDS) if (re.test(source) && !profile.likes.includes(like)) profile.likes.push(like);
  }
  return profile;
}

/** Secret Santa answers derived from the organizer's line, so nobody has to fill in a form. */
export function answersFrom(profile: Profile, now = new Date().toISOString()): Answers {
  const words = (profile.interests[0] ?? '').split(/\s+/).slice(0, 3).join(' ').slice(0, 40);
  return { likes: profile.likes.length ? profile.likes : ['Cozy stuff'], words, budget: profile.budget, answeredAt: now };
}

export function organizerMemoryId(personId: string): string {
  return `m-org-${personId}`;
}

/**
 * Stores the organizer's line on the person: profile, derived answers, and (if the line has one)
 * a memory authored by the organizer about them. A blank line leaves the person waiting.
 */
export function applyProfile(family: Family, person: Person, line: string): void {
  family.memories = family.memories.filter((m) => m.id !== organizerMemoryId(person.id));
  if (!line.trim()) {
    delete person.profile;
    return;
  }
  const profile = parseProfile(line);
  person.profile = profile;
  person.answers = answersFrom(profile);
  if (person.status === 'waiting') person.status = 'answered';
  if (profile.memory) {
    family.memories.push({
      id: organizerMemoryId(person.id),
      authorId: ORGANIZER_ID,
      withId: person.id,
      text: profile.memory.slice(0, 280),
    });
  }
}

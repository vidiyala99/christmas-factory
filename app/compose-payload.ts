// Pure composition helpers for the landing's chat-style family builder.
// The strings produced here are the one-liner payload the existing create
// action already accepts; no server code changes.

export type DraftPerson = {
  id: string;
  name: string;
  interests: string[];
  diet: string | null;
  budget: number;
  /** Role chip that added this person, when one did; survives renaming. */
  role?: string;
};

export const ROLES = [
  'Mum', 'Dad', 'Grandma', 'Grandpa', 'Aunt', 'Uncle',
  'Cousin', 'Brother', 'Sister', 'Partner', 'Kids',
] as const;

export const INTEREST_OPTIONS = [
  'Baking', 'Cooking', 'Books', 'Games', 'Tech', 'Music',
  'Outdoors', 'Art', 'Cozy stuff', 'Football', 'Gardening', 'Crafts',
] as const;

export const DIET_OPTIONS = [
  'Vegetarian', 'Vegan', 'Gluten-free', 'Nut allergy', 'Dairy-free', 'Egg allergy',
] as const;

export const BUDGET_OPTIONS = [20, 50, 100] as const;

/** Roles a family can have several of; the rest select exactly one person. */
export const REPEATABLE_ROLES: ReadonlySet<string> = new Set([
  'Grandma', 'Grandpa', 'Aunt', 'Uncle', 'Cousin', 'Brother', 'Sister', 'Kids',
]);

export const DEFAULT_INTERESTS = ['Cozy stuff'];
export const DEFAULT_BUDGET = 50;

let nextId = 1;
export function makePerson(name: string, over: Partial<Omit<DraftPerson, 'id' | 'name'>> = {}): DraftPerson {
  return {
    id: `p${nextId++}`,
    name,
    interests: [...(over.interests ?? DEFAULT_INTERESTS)],
    diet: over.diet ?? null,
    budget: over.budget ?? DEFAULT_BUDGET,
    ...(over.role ? { role: over.role } : {}),
  };
}

/** "Cousin" becomes "Cousin 2" when the role is already on the list. */
export function nextRoleName(role: string, existing: string[]): string {
  const taken = new Set(existing.map((n) => n.trim().toLowerCase()).filter(Boolean));
  if (!taken.has(role.toLowerCase())) return role;
  for (let i = 2; ; i++) {
    const candidate = `${role} ${i}`;
    if (!taken.has(candidate.toLowerCase())) return candidate;
  }
}

/** How many people on the list a role chip currently accounts for. */
export function roleCount(role: string, people: DraftPerson[]): number {
  return people.reduce((n, p) => n + (p.role === role ? 1 : 0), 0);
}

/**
 * Compact label for the selection, in first-tap order:
 * "Mum, Dad, Cousin ×2". People with no role (free replies) list under
 * their own name.
 */
export function selectionSummary(people: DraftPerson[]): string {
  const order: string[] = [];
  const counts = new Map<string, number>();
  for (const p of people) {
    const key = p.role ?? p.name.replace(/\s+/g, ' ').trim();
    if (!key) continue;
    if (!counts.has(key)) order.push(key);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return order
    .map((key) => {
      const n = counts.get(key) ?? 0;
      return n > 1 ? `${key} ×${n}` : key;
    })
    .join(', ');
}

/** One line per person, matching the format parseEntries accepts. */
export function composeOneLiners(people: DraftPerson[]): string {
  return people
    .map((p) => {
      const name = p.name.replace(/\s+/g, ' ').trim();
      if (!name) return '';
      const parts = [...p.interests];
      if (p.diet) parts.push(p.diet.toLowerCase());
      parts.push(`$${p.budget}`);
      return `${name}: ${parts.join(', ')}`;
    })
    .filter(Boolean)
    .join('\n');
}

const FILLER = /^(loves?|likes?|enjoys?|into|obsessed with|really into|and|&|,)+/i;

function snapBudget(n: number): number {
  return BUDGET_OPTIONS.reduce((best, b) => (Math.abs(b - n) < Math.abs(best - n) ? b : best), BUDGET_OPTIONS[0]);
}

/**
 * Deterministic mapping for a free chat reply. A leading capitalized word that
 * is not a known option reads as a name ("Leo loves anime" -> Leo + anime).
 * Known interests and diets map to their chips, $NN snaps to the nearest
 * budget, and leftover words (4 max) become a custom interest.
 */
export function parseFreeReply(raw: string): {
  name?: string;
  interests: string[];
  diet: string | null;
  budget: number | null;
} | null {
  const line = raw.replace(/\s+/g, ' ').trim();
  if (!line) return null;

  let rest = line;
  let name: string | undefined;
  const first = rest.split(' ')[0];
  const vocab = new Set([
    ...INTEREST_OPTIONS.map((i) => i.toLowerCase()),
    ...DIET_OPTIONS.map((d) => d.toLowerCase()),
    'loves', 'love', 'likes', 'like', 'enjoys', 'into', 'and', 'the', 'a',
  ]);
  if (/^\p{Lu}/u.test(first) && !vocab.has(first.toLowerCase())) {
    name = first.replace(/[^'\p{L}\p{N} -]/gu, '');
    rest = rest.slice(first.length).trim();
  }

  let diet: string | null = null;
  for (const d of DIET_OPTIONS) {
    if (rest.toLowerCase().includes(d.toLowerCase())) {
      diet = d;
      rest = rest.replace(new RegExp(d.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), ' ');
      break;
    }
  }

  let budget: number | null = null;
  const money = rest.match(/\$\s*(\d+)/);
  if (money) {
    budget = snapBudget(Number(money[1]));
    rest = rest.replace(money[0], ' ');
  }

  const interests: string[] = [];
  for (const opt of INTEREST_OPTIONS) {
    if (rest.toLowerCase().includes(opt.toLowerCase())) {
      interests.push(opt);
      rest = rest.replace(new RegExp(opt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), ' ');
    }
  }

  const leftover = rest
    .replace(/[.,!?]/g, ' ')
    .replace(FILLER, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(FILLER, '')
    .trim();
  if (leftover) {
    const words = leftover.split(' ').slice(0, 4).join(' ');
    if (words) interests.push(words);
  }

  return { ...(name ? { name } : {}), interests, diet, budget };
}

/** "Use our family": the seed demo family, one tap, ready to build. */
export function seedFamily(): DraftPerson[] {
  return [
    makePerson('Marigold', { interests: ['Baking', 'Books'], diet: 'Vegetarian', budget: 50 }),
    makePerson('Barnaby', { interests: ['Games'], budget: 20 }),
    makePerson('Clementine', { interests: ['Art', 'Cozy stuff'], diet: 'Nut allergy', budget: 100 }),
    makePerson('Rufus', { interests: ['Football', 'Outdoors'], budget: 50 }),
    makePerson('Winifred', { interests: ['Music'], budget: 50 }),
    makePerson('Ozzie', { interests: ['Art', 'Games'], budget: 20 }),
    makePerson('Hazelnut', { interests: ['Books', 'Gardening'], diet: 'Gluten-free', budget: 100 }),
    makePerson('Juniper'),
  ];
}

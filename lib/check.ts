import type { Family, Page } from './types';

/**
 * Deterministic page checker. Runs on every generated page before it is saved.
 * No model involved: only string rules against the family data.
 */
export type CheckResult = { ok: true } | { ok: false; reasons: string[] };

const PAIRING_WORDS =
  /\b(secret\s*santas?|santa\s+(for|to)|giftees?|gifters?|giving\s+(a\s+gifts?\s+)?to|gifts?\s+for|present\s+for|buy(ing)?\s+for|shopping\s+for|drew|drawn|draw|assigned|paired|matched)\b/i;

// Capitalized words that are not people's names.
const NON_NAME_WORDS = new Set(
  (
    'i a an the and or but so if as at by for from in into of on to with you your yours you\'re you\'ll we our us ' +
    'he she they them their his her it its this that these those there here what when where who why how ' +
    'remember merry happy christmas xmas eve day new year years holiday holidays noel season santa secret ' +
    'january february march april may june july august september october november december ' +
    'monday tuesday wednesday thursday friday saturday sunday ' +
    'mom mum dad mother father grandma grandpa granny grandad nana papa aunt auntie uncle cousin brother sister ' +
    'baby kids family everyone ' +
    'books cooking games tech music outdoors art cozy stuff ' +
    'gift gifts idea ideas memory memories love loves budget page wrote says said thanks ' +
    'oh wow yes no hey hi hello dear ho organizer'
  ).split(/\s+/),
);

const STOPWORDS = new Set(
  (
    'the and that with this from have were what when where your you our they them their there then than ' +
    'about into over just like also very really some much more most been being does did doing done ' +
    'remember time times once ever back still even only made make making went going came come ' +
    'wrote said says while after before because would could should will shall was are his her hers him she ' +
    'all any each every both other such own same too can may might must one two three'
  ).split(/\s+/),
);

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Crude stemmer so "bake", "baked", "baking" and "bakes" share one key. */
function stem(word: string): string {
  let w = word;
  if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 3 && w.endsWith('e')) w = w.slice(0, -1);
  return w;
}

/** Content words used for the memory overlap check. */
export function keyWords(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/['’]s\b/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
  return new Set(words.map(stem));
}

/** Capitalized words that are not at the start of a sentence and look like names. */
function capitalizedCandidates(text: string): string[] {
  const out: string[] = [];
  for (const sentence of sentences(text)) {
    const tokens = sentence.match(/[\p{L}][\p{L}'’-]*/gu) ?? [];
    tokens.forEach((tok, i) => {
      if (i === 0) return;
      if (!/^\p{Lu}\p{Ll}/u.test(tok)) return;
      out.push(tok.replace(/['’]s$/u, '').replace(/['’]$/u, ''));
    });
  }
  return out;
}

export type PageContext = {
  family: Family;
  personId: string;
};

type PageText = { where: string; kind: 'greeting' | 'giftTitle' | 'giftWhy' | 'memory'; text: string };

export function pageTexts(page: Page): PageText[] {
  return [
    { where: 'greeting', kind: 'greeting', text: page.greeting },
    ...page.gifts.flatMap((g, i): PageText[] => [
      { where: `gift ${i + 1}`, kind: 'giftTitle', text: g.title },
      { where: `gift ${i + 1}`, kind: 'giftWhy', text: g.why },
    ]),
    ...page.memories.map((m, i): PageText => ({ where: `memory card ${i + 1}`, kind: 'memory', text: m.text })),
  ];
}

export function checkPage(page: Page, { family, personId }: PageContext): CheckResult {
  const reasons: string[] = [];
  const me = family.people.find((p) => p.id === personId);
  if (!me) return { ok: false, reasons: ['Person is not in this family.'] };
  const giftee = family.people.find((p) => p.id === me.gifteeId);
  if (!giftee) return { ok: false, reasons: ['Person has no assigned giftee.'] };

  // 0. Shape
  if (!page || typeof page !== 'object') return { ok: false, reasons: ['Page is empty.'] };
  if (!Array.isArray(page.gifts) || page.gifts.length !== 3) reasons.push('Shape: page must have exactly 3 gift ideas.');
  if (!Array.isArray(page.memories)) reasons.push('Shape: memory cards are missing.');
  if (typeof page.greeting !== 'string' || !page.greeting.trim()) reasons.push('Shape: greeting is empty.');
  if (reasons.length) return { ok: false, reasons };

  const texts = pageTexts(page);
  const allowedIds = new Set([me.id, giftee.id]);
  const idsByName = new Map(family.people.map((person) => [person.name.toLowerCase(), person.id]));
  // Longest-first keeps a numbered role distinct from its shorter role name.
  const namePattern = [...idsByName.keys()].sort((a, b) => b.length - a.length).map(escapeRe).join('|');
  const familyNameRe = new RegExp(`(^|[^\\p{L}])(${namePattern})(?![\\p{L}])`, 'giu');
  const mentionsOther = (text: string): boolean => {
    for (const match of text.matchAll(familyNameRe)) {
      const id = idsByName.get(match[2].toLowerCase());
      if (id !== undefined && !allowedIds.has(id)) return true;
    }
    return false;
  };

  // 1. Secrecy
  if (page.gifteeName.trim().toLowerCase() !== giftee.name.toLowerCase()) {
    reasons.push('Secrecy: the page names the wrong giftee.');
  }
  for (const { where, text } of texts) {
    for (const s of sentences(text)) {
      if (!PAIRING_WORDS.test(s)) continue;
      if (mentionsOther(s)) {
        reasons.push(`Secrecy: ${where} puts another family member next to Secret Santa wording.`);
        break;
      }
    }
  }
  // Greeting and gift ideas are about this person's own pair, so no one else may appear there.
  for (const { where, text } of texts.filter((t) => t.kind !== 'memory')) {
    if (mentionsOther(text)) {
      reasons.push(`Secrecy: ${where} mentions a family member other than the giftee.`);
    }
  }

  // 2. Names
  const familyNameWords = new Set(
    family.people.flatMap((p) => p.name.toLowerCase().split(/[\s-]+/)),
  );
  const allowedFromSources = new Set<string>();
  for (const m of family.memories) {
    for (const w of capitalizedCandidates(m.text)) allowedFromSources.add(w.toLowerCase());
    for (const w of m.text.match(/\p{Lu}\p{Ll}+/gu) ?? []) allowedFromSources.add(w.toLowerCase());
  }
  for (const w of (giftee.answers?.words ?? '').match(/\p{L}+/gu) ?? []) allowedFromSources.add(w.toLowerCase());
  const unknown = new Set<string>();
  // Gift titles are Title Case product names, so they skip this rule; the secrecy rules still cover them.
  for (const { text } of texts.filter((t) => t.kind !== 'giftTitle')) {
    for (const word of capitalizedCandidates(text)) {
      const w = word.toLowerCase();
      if (NON_NAME_WORDS.has(w) || familyNameWords.has(w) || allowedFromSources.has(w)) continue;
      unknown.add(word);
    }
  }
  if (page.gifteeName && !family.people.some((p) => p.name.toLowerCase() === page.gifteeName.trim().toLowerCase())) {
    unknown.add(page.gifteeName);
  }
  if (unknown.size) reasons.push(`Names: not in the family list: ${[...unknown].join(', ')}.`);

  // 3. No invented memories
  const seen = new Set<string>();
  page.memories.forEach((card, i) => {
    const label = `memory card ${i + 1}`;
    const src = family.memories.find((m) => m.id === card.memoryId);
    if (!src) {
      reasons.push(`Memory: ${label} cites a memory that doesn't exist.`);
      return;
    }
    if (src.authorId !== me.id && src.withId !== me.id) {
      reasons.push(`Memory: ${label} cites a memory that doesn't involve this person.`);
      return;
    }
    if (seen.has(card.memoryId)) reasons.push(`Memory: ${label} repeats a memory.`);
    seen.add(card.memoryId);
    const srcWords = keyWords(src.text);
    const cardWords = keyWords(card.text);
    const shared = [...srcWords].filter((w) => cardWords.has(w)).length;
    const needed = Math.min(3, srcWords.size);
    if (shared < needed) {
      reasons.push(`Memory: ${label} doesn't match what the family wrote (shares ${shared} of ${needed} key words).`);
    }
  });

  // 4. Budget
  const budget = me.answers?.budget;
  if (!budget) {
    reasons.push('Budget: this person has not picked a budget.');
  } else {
    page.gifts.forEach((g, i) => {
      if (typeof g.price !== 'number' || !Number.isFinite(g.price) || g.price <= 0) {
        reasons.push(`Budget: gift ${i + 1} has no valid price.`);
      } else if (g.price > budget) {
        reasons.push(`Budget: gift ${i + 1} costs $${g.price}, over the $${budget} budget.`);
      }
    });
  }

  return reasons.length ? { ok: false, reasons: [...new Set(reasons)] } : { ok: true };
}

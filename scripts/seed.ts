/**
 * Creates a made-up demo family of 8 (no real people). Seven have answered; one ("Juniper")
 * is left for the live answering demo. Run: npm run seed
 */
import { memoryIdFor, newFamily, type Rand } from '../lib/family';
import { rebuild } from '../lib/factory';
import { hasGatewayCredentials } from '../lib/generate';
import { createFamily, getFamily, storeKind } from '../lib/store';
import type { Answers, Budget, Like } from '../lib/types';

const NAMES = ['Marigold', 'Barnaby', 'Clementine', 'Rufus', 'Winifred', 'Ozzie', 'Hazelnut', 'Juniper'];
const LIVE = 'Juniper';

const ANSWERS: Record<string, { likes: Like[]; words: string; budget: Budget }> = {
  Marigold: { likes: ['Cooking', 'Books'], words: 'spicy, mystery', budget: 50 },
  Barnaby: { likes: ['Games', 'Tech'], words: 'puzzles', budget: 20 },
  Clementine: { likes: ['Art', 'Cozy stuff'], words: 'watercolor, tea', budget: 100 },
  Rufus: { likes: ['Outdoors'], words: 'trail running', budget: 50 },
  Winifred: { likes: ['Music', 'Cozy stuff'], words: 'jazz, wool', budget: 50 },
  Ozzie: { likes: ['Games', 'Outdoors'], words: '', budget: 20 },
  Hazelnut: { likes: ['Books', 'Art'], words: 'poetry', budget: 100 },
};

// [author, with, text]
const MEMORIES: [string, string, string][] = [
  ['Marigold', 'Barnaby', 'Barnaby and I burned the gingerbread house so badly the smoke alarm sang along to the carols.'],
  ['Barnaby', 'Rufus', 'Rufus and I got the canoe stuck on a sandbar at the lake and had to push it back with our feet.'],
  ['Clementine', 'Winifred', 'Winifred taught me to knit on the long train ride north, and my first scarf was three feet of knots.'],
  ['Rufus', 'Ozzie', 'Ozzie and I built a snow fort in the backyard that lasted until March.'],
  ['Winifred', 'Hazelnut', 'Hazelnut read ghost stories by flashlight during the big power outage and nobody slept.'],
  ['Ozzie', 'Marigold', 'Marigold let me crack all the eggs for the holiday pancakes and only half went in the bowl.'],
  ['Hazelnut', 'Clementine', 'Clementine and I painted the garden fence purple without asking anyone first.'],
];

// Small deterministic PRNG so the demo draw is the same every run.
function seededRand(seed: number): Rand {
  let s = seed >>> 0;
  return (max) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s % max;
  };
}

async function main() {
  const family = newFamily(NAMES, seededRand(2026));
  const idOf = (name: string) => family.people.find((p) => p.name === name)!.id;
  const now = new Date().toISOString();

  for (const p of family.people) {
    const a = ANSWERS[p.name];
    if (!a) continue;
    p.answers = { ...a, answeredAt: now } satisfies Answers;
    p.status = 'answered';
  }
  family.memories = MEMORIES.map(([author, withName, text]) => ({
    id: memoryIdFor(idOf(author)),
    authorId: idOf(author),
    withId: idOf(withName),
    text,
  }));

  await createFamily(family);
  await rebuild(family.id, family.people.map((p) => p.id), 'Demo family seeded');
  const saved = (await getFamily(family.id))!;

  const base = process.env.BASE_URL ?? 'http://localhost:3000';
  console.log(`Seeded demo family ${saved.id} (store: ${storeKind()}, writer: ${hasGatewayCredentials() ? 'AI Gateway' : 'offline template'})`);
  console.log(`\nOrganizer: ${base}/o/${saved.orgToken}\n`);
  for (const p of saved.people) {
    const note = p.name === LIVE ? '  <- answer live' : '';
    const reasons = p.blockReasons?.length ? `  (${p.blockReasons.join(' ')})` : '';
    console.log(`${p.name.padEnd(11)} ${p.status.padEnd(9)} ${base}/p/${p.token}${note}${reasons}`);
  }
  const blocked = saved.people.filter((p) => p.status === 'blocked');
  if (blocked.length) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

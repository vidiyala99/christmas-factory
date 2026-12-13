/**
 * Creates a made-up demo family of 8 (no real people) from organizer one-liners. Seven have a line;
 * "Juniper" has none and is left for the live answering demo. Run: npm run seed
 */
import { newFamily, type Rand } from '../lib/family';
import { rebuild } from '../lib/factory';
import { hasGatewayCredentials } from '../lib/generate';
import { applyProfile } from '../lib/profile';
import { createFamily, getFamily, storeKind } from '../lib/store';

const LINES: [string, string][] = [
  ['Marigold', 'mum, loves baking and mystery novels, vegetarian, makes the best apple pie, $50'],
  ['Barnaby', 'brother, into board games and puzzles, $20'],
  ['Clementine', 'loves watercolor painting and tea, nut allergy, $100'],
  ['Rufus', 'uncle, football and trail running, remember when he got the canoe stuck on a sandbar at the lake, $50'],
  ['Winifred', 'grandma, jazz records and knitting, $50'],
  ['Ozzie', 'cousin, obsessed with anime and drawing, $20'],
  ['Hazelnut', 'loves poetry and gardening, gluten-free, $100'],
  ['Juniper', ''],
];
const LIVE = 'Juniper';

// Small deterministic PRNG so the demo draw is the same every run.
function seededRand(seed: number): Rand {
  let s = seed >>> 0;
  return (max) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s % max;
  };
}

async function main() {
  const family = newFamily(
    LINES.map(([name]) => name),
    seededRand(2026),
  );
  family.people.forEach((p, i) => applyProfile(family, p, LINES[i][1]));

  await createFamily(family);
  await rebuild(family.id, family.people.map((p) => p.id), 'Demo family seeded');
  const saved = (await getFamily(family.id))!;

  const base = process.env.BASE_URL ?? 'http://localhost:3000';
  console.log(`Seeded demo family ${saved.id} (store: ${storeKind()}, writer: ${hasGatewayCredentials() ? 'AI Gateway' : 'offline template'})`);
  console.log(`\nOrganizer: ${base}/o/${saved.orgToken}\n`);
  for (const p of saved.people) {
    const note = p.name === LIVE ? '  <- answer live' : '';
    const lead = p.lead ? `  lead=${p.lead}` : '';
    const reasons = p.blockReasons?.length ? `  (${p.blockReasons.join(' ')})` : '';
    console.log(`${p.name.padEnd(11)} ${p.status.padEnd(9)} ${base}/p/${p.token}${lead}${note}${reasons}`);
  }
  if (saved.people.some((p) => p.status === 'blocked')) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

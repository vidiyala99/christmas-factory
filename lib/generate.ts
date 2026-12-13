import { z } from 'zod';
import type { Budget, GeneratorKind, Like, Page } from './types';

/**
 * Everything the generator is allowed to see for one person's page. Nothing else from the
 * family (other pairs, other people's likes, unrelated memories) is passed in.
 */
export type GenerateInput = {
  name: string;
  gifteeName: string;
  gifteeLikes: Like[];
  gifteeWords: string;
  budget: Budget;
  memories: { id: string; author: string; withName: string; text: string }[];
};

export type GenerateResult = { page: Page; generator: GeneratorKind; error?: string };

export const DEFAULT_MODEL = 'anthropic/claude-haiku-5.5';

const pageSchema = z.object({
  greeting: z.string().describe('One or two warm sentences greeting the person by name and naming their giftee.'),
  gifteeName: z.string().describe('Exactly the giftee name given in the input.'),
  gifts: z
    .array(
      z.object({
        title: z.string().describe('Short gift name, no person names.'),
        why: z.string().describe('One sentence on why it fits the giftee.'),
        price: z.number().describe('Typical price in whole US dollars, at or under the budget.'),
      }),
    )
    .length(3),
  memories: z.array(
    z.object({
      memoryId: z.string().describe('The id of the source memory, copied exactly.'),
      text: z.string().describe('A warm "Remember when" rephrasing that keeps the original key words and facts.'),
    }),
  ),
});

/**
 * True when the AI Gateway can authenticate: an API key locally, or OIDC on Vercel (where the
 * token can arrive per request instead of as an env var, so VERCEL=1 counts too).
 */
export function hasGatewayCredentials(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.FAMILY_SANTA_GENERATOR === 'template') return false;
  return Boolean(env.AI_GATEWAY_API_KEY || env.VERCEL_OIDC_TOKEN || env.VERCEL === '1');
}

export async function generatePage(input: GenerateInput, feedback: string[] = []): Promise<GenerateResult> {
  if (!hasGatewayCredentials()) return { page: templatePage(input, feedback), generator: 'template' };
  try {
    return { page: await aiPage(input, feedback), generator: 'ai' };
  } catch (e) {
    // A gateway outage should not stop the factory; the template output goes through the same checker.
    return { page: templatePage(input, feedback), generator: 'template', error: (e as Error).message };
  }
}

const INSTRUCTIONS = `You write one private Christmas page for a family Secret Santa.
Rules (a strict automatic checker enforces them, and breaking any blocks the page):
- Name exactly one giftee: the one given. In the greeting and gift ideas, mention no person except the reader and their giftee.
- Never say who anyone else is buying for, or who is buying for the reader.
- Use only names that appear in the input. Do not invent people, places, or events.
- Exactly 3 gift ideas based on the giftee's likes, each with a realistic price at or under the budget. No brand-new names of people in titles.
- One memory card per input memory, citing its exact id. Rephrase warmly as "Remember when..." but keep the original key words and facts; add nothing that is not in the memory.
- Plain, festive, readable language. No emojis.`;

async function aiPage(input: GenerateInput, feedback: string[]): Promise<Page> {
  const { generateText, Output } = await import('ai');
  const prompt = [
    `Reader: ${input.name}`,
    `Giftee: ${input.gifteeName}`,
    `Giftee likes: ${input.gifteeLikes.join(', ')}${input.gifteeWords ? ` (in their words: "${input.gifteeWords}")` : ''}`,
    `Budget: $${input.budget} per gift`,
    `Memories involving ${input.name} (JSON):`,
    JSON.stringify(input.memories),
    feedback.length
      ? `Your previous draft was rejected by the checker for these reasons. Fix every one:\n- ${feedback.join('\n- ')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const { output } = await generateText({
    model: process.env.AI_MODEL || DEFAULT_MODEL,
    system: INSTRUCTIONS,
    prompt,
    output: Output.object({ schema: pageSchema }),
    temperature: feedback.length ? 0.2 : 0.7,
    maxRetries: 1,
    timeout: 25_000,
  });
  return output as Page;
}

// ---------------------------------------------------------------------------
// Deterministic template generator (offline fallback)
// ---------------------------------------------------------------------------

type CatalogItem = { title: string; why: string; price: number };

export const CATALOG: Record<Like, CatalogItem[]> = {
  Books: [
    { title: 'A pocket poetry collection', why: 'small enough to carry everywhere', price: 14 },
    { title: 'A handsome bookmark and reading light set', why: 'makes late-night reading easier', price: 18 },
    { title: 'A hardcover edition of a modern classic', why: 'a keeper for the shelf', price: 32 },
    { title: 'A bookstore gift card', why: 'lets them pick the next favorite', price: 45 },
    { title: 'A three-month book subscription', why: 'a surprise in the mail every month', price: 90 },
  ],
  Cooking: [
    { title: 'A jar of smoked flaky sea salt', why: 'an everyday upgrade for every dish', price: 12 },
    { title: 'A spice sampler tin', why: 'new flavors to play with', price: 19 },
    { title: 'A cast iron skillet', why: 'lasts a lifetime and only gets better', price: 40 },
    { title: 'A wooden cutting board with their initials', why: 'personal and useful', price: 48 },
    { title: 'A hands-on cooking class for two', why: 'a fun night out that teaches something new', price: 95 },
  ],
  Games: [
    { title: 'A quick card game for travel', why: 'perfect for waiting at the airport', price: 15 },
    { title: 'A clever two-player puzzle game', why: 'easy to learn, hard to put down', price: 20 },
    { title: 'A family board game for big tables', why: 'made for holiday nights', price: 42 },
    { title: 'A cooperative strategy game', why: 'everyone wins or loses together', price: 50 },
    { title: 'A deluxe edition of a favorite board game', why: 'upgraded pieces worth showing off', price: 85 },
  ],
  Tech: [
    { title: 'A braided charging cable three-pack', why: 'there is never a cable when you need one', price: 16 },
    { title: 'A pocket power bank', why: 'keeps the phone alive on long days', price: 20 },
    { title: 'A compact wireless speaker', why: 'music anywhere in the house', price: 45 },
    { title: 'A smart plug starter set', why: 'a gentle way into a smarter home', price: 35 },
    { title: 'Noise-cancelling earbuds', why: 'quiet on planes and trains', price: 99 },
  ],
  Music: [
    { title: 'A songbook of holiday classics', why: 'for singing along this season', price: 15 },
    { title: 'A vinyl record of a classic album', why: 'sounds warmer than streaming', price: 25 },
    { title: 'A beginner ukulele', why: 'four strings and a lot of fun', price: 48 },
    { title: 'A pair of comfortable over-ear headphones', why: 'long listening without sore ears', price: 50 },
    { title: 'Concert tickets for a local show', why: 'live music beats any playlist', price: 90 },
  ],
  Outdoors: [
    { title: 'A pair of merino hiking socks', why: 'warm, dry feet on every trail', price: 18 },
    { title: 'A rechargeable headlamp', why: 'hands free after dark', price: 20 },
    { title: 'An insulated water bottle', why: 'cold water all day or hot cocoa all night', price: 35 },
    { title: 'A packable camping hammock', why: 'a nap spot anywhere there are two trees', price: 50 },
    { title: 'A national parks annual pass', why: 'a year of adventures', price: 80 },
  ],
  Art: [
    { title: 'A pocket sketchbook', why: 'ready whenever inspiration hits', price: 12 },
    { title: 'A set of brush pens', why: 'bold lines with no cleanup', price: 19 },
    { title: 'A watercolor travel kit', why: 'paint anywhere', price: 38 },
    { title: 'A beginner pottery kit', why: 'something new to shape', price: 46 },
    { title: 'A weekend art workshop', why: 'learn from a working artist', price: 95 },
  ],
  'Cozy stuff': [
    { title: 'A box of fancy hot cocoa', why: 'winter in a mug', price: 15 },
    { title: 'A soy candle that smells like pine', why: 'holiday mood in every room', price: 20 },
    { title: 'A pair of fleece-lined slippers', why: 'warm toes all winter', price: 35 },
    { title: 'A chunky knit throw blanket', why: 'the best seat on the couch', price: 50 },
    { title: 'A weighted blanket', why: 'deep, calm sleep', price: 95 },
  ],
};

function pickGifts(likes: Like[], budget: Budget): CatalogItem[] {
  const pool = likes.length ? likes : (['Cozy stuff'] as Like[]);
  const used = new Set<string>();
  const picks: CatalogItem[] = [];
  // Round-robin over likes, taking the priciest unused item that fits each time.
  for (let round = 0; picks.length < 3 && round < 15; round++) {
    const like = pool[round % pool.length];
    const item = CATALOG[like]
      .filter((it) => it.price <= budget && !used.has(it.title))
      .sort((a, b) => b.price - a.price)[0];
    if (item) {
      used.add(item.title);
      picks.push(item);
    }
  }
  // Narrow likes at a low budget can run out of items; top up from any category.
  const rest = Object.values(CATALOG)
    .flat()
    .filter((it) => it.price <= budget && !used.has(it.title))
    .sort((a, b) => b.price - a.price);
  while (picks.length < 3 && rest.length) picks.push(rest.shift()!);
  return picks;
}

function likeLabel(like: Like): string {
  return like === 'Cozy stuff' ? 'cozy things' : like.toLowerCase();
}

export function templatePage(input: GenerateInput, feedback: string[] = []): Page {
  const words = input.gifteeWords.trim();
  const likesText = input.gifteeLikes.map(likeLabel).join(', ') || 'cozy things';
  const gifts = pickGifts(input.gifteeLikes, input.budget).map((item, i) => ({
    title: item.title,
    why:
      `${input.gifteeName} loves ${likesText}, and this is ${item.why}.` +
      (i === 0 && words ? ` It fits the words "${words}".` : ''),
    price: item.price,
  }));

  // On a retry, leave out memory cards the checker rejected rather than reshaping them.
  const rejected = new Set(
    feedback.flatMap((r) => [...r.matchAll(/memory card (\d+)/g)].map((m) => Number(m[1]) - 1)),
  );
  const memories = input.memories
    .filter((_, i) => !rejected.has(i))
    .map((m) => ({
      memoryId: m.id,
      text:
        m.author === input.name
          ? `Remember when... you wrote: "${m.text}"`
          : `Remember when... ${m.author} wrote: "${m.text}"`,
    }));

  return {
    greeting: `Merry Christmas, ${input.name}! This year you are the Secret Santa for ${input.gifteeName}. Keep it quiet.`,
    gifteeName: input.gifteeName,
    gifts,
    memories,
  };
}

import { z } from 'zod';
import { DEFAULT_MODEL, hasGatewayCredentials } from '../../generate';
import { catalog } from './catalog';
import type { ShoppingInput, ShoppingPlan } from './input';

type Item = NonNullable<ReturnType<typeof catalog.get>>;

function totalFor(itemIds: string[]): number {
  return itemIds.reduce((total, id) => total + (catalog.get(id)?.price ?? 0), 0);
}

export async function generateShopping(input: ShoppingInput, feedback: string[]): Promise<ShoppingPlan> {
  const candidates = [...catalog.values()].filter(({ like }) => input.likes.includes(like));
  const plan = (itemIds: string[]): ShoppingPlan => ({
    giverId: input.giverId,
    gifteeId: input.gifteeId,
    itemIds,
    total: totalFor(itemIds),
  });

  if (hasGatewayCredentials() && feedback.length === 0) {
    try {
      const { generateText, Output } = await import('ai');
      const { output } = await generateText({
        model: process.env.AI_MODEL || DEFAULT_MODEL,
        system: 'Pick exactly three distinct catalog gifts that work well together and fit the total budget. Return only their item IDs.',
        prompt: JSON.stringify({ budget: input.budget, catalog: candidates }),
        output: Output.object({ schema: z.object({ itemIds: z.array(z.enum(candidates.map(({ id }) => id))).length(3) }) }),
        maxRetries: 0,
        timeout: 15_000,
      });
      return plan(output.itemIds);
    } catch {
      // A gateway failure must not prevent an offline plan from reaching the checker.
    }
  }

  const cheapest = candidates.sort((a, b) => a.price - b.price);
  const selected: Item[] = [];
  let remaining: number = input.budget;
  for (let i = 0; i < 3; i++) {
    const available = cheapest.filter((item) => !selected.includes(item));
    const ordered = [...available].sort((a, b) =>
      Number(selected.some(({ like }) => like === a.like)) -
      Number(selected.some(({ like }) => like === b.like)) ||
      b.price - a.price,
    );
    const choice = ordered.find((item) => {
      // A pick is only affordable if the cheapest remaining gifts can still fill the basket.
      const reserve = available.filter((other) => other !== item).slice(0, 2 - i);
      return item.price + reserve.reduce((sum, other) => sum + other.price, 0) <= remaining;
    });
    if (!choice) break;
    selected.push(choice);
    remaining -= choice.price;
  }
  return plan(selected.map(({ id }) => id));
}

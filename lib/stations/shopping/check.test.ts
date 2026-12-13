import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newFamily, personById } from '../../family';
import { applyProfile } from '../../profile';
import { BUDGETS, LIKES, type Budget } from '../../types';
import { shopping } from './index';
import type { ShoppingPlan } from './input';

function setup(budget: Budget = 20) {
  const family = newFamily(['Ada', 'Bram', 'Cleo'], () => 0);
  const giver = family.people[0];
  const giftee = personById(family, giver.gifteeId)!;
  applyProfile(family, giver, `loves games, $${budget}`);
  applyProfile(family, giftee, 'loves books, $100');
  return {
    family, giver, giftee,
    ctx: { family, personId: giver.id },
    plan: {
      giverId: giver.id, gifteeId: giftee.id,
      itemIds: ['bookmark', 'paperback', 'book-light'], total: 18,
    } satisfies ShoppingPlan,
  };
}

describe('shopping station', () => {
  it('accepts three matching gifts under the giver’s budget and renders purchase details', () => {
    const { family, giver, giftee, ctx, plan } = setup();
    expect(shopping.buildInput(family, giver.id)).toEqual({
      giverId: giver.id, gifteeId: giftee.id, likes: ['Books'], budget: 20,
    });
    expect(shopping.check(plan, ctx)).toEqual({ ok: true });
    const markup = renderToStaticMarkup(shopping.Card({ output: plan, family, person: giver, full: true }));
    expect(markup).toContain('Where to buy: Local bookstore');
    expect(markup).toContain('Estimated total: $18');
  });

  it('rejects an over-budget basket even when each item fits, as well as a misreported total', () => {
    const { ctx, plan } = setup();
    const expensive = { ...plan, itemIds: ['bookmark', 'book-light', 'reading-journal'], total: 26 };
    expect(shopping.check(expensive, ctx)).toMatchObject({ ok: false, reasons: [expect.stringContaining('budget')] });
    expect(shopping.check({ ...plan, total: 1 }, ctx)).toMatchObject({ ok: false });
  });

  it('rejects missing, repeated, invented, and mismatched gifts', () => {
    const { ctx, plan } = setup();
    for (const itemIds of [
      ['bookmark', 'paperback'],
      ['bookmark', 'bookmark', 'paperback'],
      ['bookmark', 'paperback', 'invented-gift'],
      ['bookmark', 'paperback', 'dice'],
    ]) {
      expect(shopping.check({ ...plan, itemIds }, ctx)).toMatchObject({ ok: false });
    }
  });

  it('does not render a giver’s shopping plan on their giftee’s invite', () => {
    const { family, giver, giftee, ctx, plan } = setup();
    expect(shopping.check(plan, { family, personId: giftee.id })).toMatchObject({ ok: false });
    expect(shopping.Card({ output: plan, family, person: giftee, full: false })).toBeNull();
    expect(shopping.check({ ...plan, gifteeId: giver.id }, ctx)).toMatchObject({ ok: false });
  });

  it('has a deterministic three-item template for every single like and budget', async () => {
    for (const budget of BUDGETS) {
      const { family, giver, giftee, ctx } = setup(budget);
      for (const like of LIKES) {
        giftee.answers!.likes = [like];
        const input = shopping.buildInput(family, giver.id)!;
        const result = await shopping.generate(input, []);
        expect(shopping.check(result, ctx)).toEqual({ ok: true });
        expect(await shopping.generate(input, [])).toEqual(result);
      }
    }
  });
});

import type { CheckResult } from '../../check';
import type { StationCtx } from '../types';
import { catalog } from './catalog';
import { shoppingInput, type ShoppingPlan } from './input';

export function checkShopping(output: ShoppingPlan, { family, personId }: StationCtx): CheckResult {
  const input = shoppingInput(family, personId);
  if (!input || output?.giverId !== personId || output.gifteeId !== input.gifteeId) {
    return { ok: false, reasons: ['The plan is not for this giver and their assigned giftee.'] };
  }
  if (!Array.isArray(output.itemIds) || output.itemIds.length !== 3 || new Set(output.itemIds).size !== 3) {
    return { ok: false, reasons: ['Choose exactly three distinct gifts.'] };
  }

  const gifts = output.itemIds.map((id) => catalog.get(id));
  if (gifts.some((gift) => !gift || !input.likes.includes(gift.like))) {
    return { ok: false, reasons: ['Every gift must be a catalog item that matches a giftee like.'] };
  }
  const total = gifts.reduce((sum, gift) => sum + (gift?.price ?? 0), 0);
  if (total !== output.total || total > input.budget) {
    return { ok: false, reasons: ['The total must equal the item prices and fit the giver’s budget.'] };
  }
  return { ok: true };
}

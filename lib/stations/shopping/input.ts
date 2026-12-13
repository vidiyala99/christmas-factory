import { personById } from '../../family';
import type { Budget, Family, Like } from '../../types';

export type ShoppingInput = { giverId: string; gifteeId: string; likes: Like[]; budget: Budget };
export type ShoppingPlan = { giverId: string; gifteeId: string; itemIds: string[]; total: number };

export function shoppingInput(family: Family, personId: string): ShoppingInput | null {
  const giver = personById(family, personId);
  if (!giver?.answers || giver.id === giver.gifteeId) return null;
  const giftee = personById(family, giver.gifteeId);
  if (!giftee?.answers?.likes.length) return null;
  return { giverId: giver.id, gifteeId: giftee.id, likes: giftee.answers.likes, budget: giver.answers.budget };
}

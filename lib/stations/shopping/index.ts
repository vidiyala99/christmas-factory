import type { Station } from '../types';
import { ShoppingCard } from './Card';
import { checkShopping } from './check';
import { generateShopping } from './generate';
import { shoppingInput, type ShoppingInput, type ShoppingPlan } from './input';

export const shopping: Station<ShoppingInput, ShoppingPlan> = {
  id: 'shopping',
  title: 'Shopping',
  emoji: '🛍️',
  tags: ['shopping', 'gifts'],
  buildInput: shoppingInput,
  generate: generateShopping,
  check: checkShopping,
  Card: ShoppingCard,
};

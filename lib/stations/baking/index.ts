import type { Station } from '../types';
import { BakingCard } from './Card';
import { buildBakingInput, checkRecipe, type BakingOutput } from './check';
import { generateRecipe, type BakingInput } from './generate';

export const baking: Station<BakingInput, BakingOutput> = {
  id: 'baking',
  title: 'Baking',
  emoji: '🥧',
  tags: ['baking', 'cooking', 'food', 'recipes'],
  buildInput: buildBakingInput,
  generate: generateRecipe,
  check: checkRecipe,
  Card: BakingCard,
};

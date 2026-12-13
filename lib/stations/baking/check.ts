import type { CheckResult } from '../../check';
import { personById } from '../../family';
import { DIETS, type Family } from '../../types';
import type { StationCtx } from '../types';
import type { BakingInput } from './generate';
import { dietConflicts, isRecipeId, type RecipeId } from './recipes';

export type BakingOutput = { recipeId: RecipeId };

function familyDiets(family: Family) {
  return DIETS.filter((diet) => family.people.some((p) => p.profile?.diet.includes(diet)));
}

export function buildBakingInput(family: Family, personId: string): BakingInput | null {
  const person = personById(family, personId);
  if (!person) return null;
  return {
    dish: person.profile?.dish,
    interests: person.profile?.interests ?? person.answers?.likes ?? [],
    diets: familyDiets(family),
  };
}

export function checkRecipe(output: unknown, { family, personId }: StationCtx): CheckResult {
  if (!family.people.some((p) => p.id === personId)) {
    return { ok: false, reasons: ['Person is not in this family.'] };
  }
  if (!output || typeof output !== 'object' || !('recipeId' in output) || !isRecipeId(output.recipeId)) {
    return { ok: false, reasons: ['Recipe is not in the checked catalog.'] };
  }
  const reasons = dietConflicts(output.recipeId, familyDiets(family));
  return reasons.length ? { ok: false, reasons } : { ok: true };
}

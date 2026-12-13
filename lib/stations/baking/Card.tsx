import type { CardProps } from '../types';
import { buildBakingInput, checkRecipe, type BakingOutput } from './check';
import { templateRecipe } from './generate';
import { recipes } from './recipes';

export function BakingCard({ output, family, person, full }: CardProps<BakingOutput>) {
  const ctx = { family, personId: person.id };
  let current = output;
  // Adding a guest can change the family diet without rebuilding this person's invite.
  if (!checkRecipe(current, ctx).ok) {
    const input = buildBakingInput(family, person.id);
    if (!input) return null;
    current = templateRecipe(input);
    if (!checkRecipe(current, ctx).ok) return null;
  }

  const recipe = recipes[current.recipeId];
  return (
    <div style={{ marginBlock: 12, overflowWrap: 'anywhere' }}>
      <h3>{recipe.title}</h3>
      <p className="hint">For the family dinner · Serves {recipe.servings} · About {recipe.minutes} minutes</p>
      {full && (
        <>
          <h3>Ingredients</h3>
          <ul style={{ paddingInlineStart: 24 }}>
            {recipe.ingredients.map(([quantity, ingredient]) => (
              <li key={ingredient}>{quantity} {ingredient}</li>
            ))}
          </ul>
          <h3>Method</h3>
          <ol style={{ paddingInlineStart: 24 }}>
            {recipe.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <p className="hint">For allergies, verify package labels and use clean utensils and surfaces to avoid cross-contact.</p>
        </>
      )}
    </div>
  );
}

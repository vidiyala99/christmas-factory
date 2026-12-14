import type { CardProps } from '../types';
import { buildBakingInput, checkRecipe, type BakingOutput } from './check';
import { templateRecipe } from './generate';
import { recipes } from './recipes';

const css = `
.baking-card { margin: 0; padding: 0; color: var(--ink); font-family: var(--body); overflow-wrap: anywhere; container-type: inline-size; }
.baking-card .baking-header { padding-bottom: 1.5rem; border-bottom: 1px solid var(--line); }
.baking-card .baking-for { margin: 0 0 .65rem; color: var(--green); font: 1.05rem/1.2 var(--hand); }
.baking-card .baking-title { margin: 0; max-width: 18ch; color: var(--red); font: italic 650 clamp(2.25rem, 6vw, 4.5rem)/1 var(--display); letter-spacing: -.03em; text-wrap: balance; }
.baking-card .baking-meta { display: flex; gap: .4rem .75rem; flex-wrap: wrap; margin: 1rem 0 0; color: var(--muted); font-size: .9rem; }
.baking-card .baking-meta strong { color: var(--ink); }
.baking-card .baking-layout { display: grid; gap: 2rem; margin-top: 1.75rem; }
.baking-card .baking-section-title { margin: 0 0 .65rem; color: var(--green); font: 650 1.35rem/1.2 var(--display); }
.baking-card .baking-ingredients { list-style: none; margin: 0; padding: 0; }
.baking-card .baking-ingredients li { display: grid; grid-template-columns: 4rem minmax(0, 1fr); gap: .65rem; padding: .55rem 0; border-top: 1px solid var(--line); }
.baking-card .baking-ingredients li:last-child { border-bottom: 1px solid var(--line); }
.baking-card .baking-ingredients strong { color: var(--green); font-variant-numeric: tabular-nums; }
.baking-card .baking-method { margin: 0; padding-inline-start: 1.5rem; color: var(--red); font-weight: 700; }
.baking-card .baking-method li { padding: .35rem 0 .55rem .25rem; }
.baking-card .baking-method li::marker { font-variant-numeric: tabular-nums; }
.baking-card .baking-method span { color: var(--ink); font-weight: 400; }
.baking-card .baking-note { margin: 1.75rem 0 0; padding: 1rem 0 0; border-top: 1px solid var(--line); color: var(--green); font-size: .88rem; }
@container (min-width: 42rem) {
  .baking-card .baking-layout { grid-template-columns: minmax(13rem, .8fr) minmax(0, 1.35fr); gap: clamp(2rem, 5vw, 4.5rem); }
}
@media (prefers-reduced-motion: no-preference) {
  .baking-card .baking-title { animation: baking-title-in calc(var(--dur, 320ms) + 120ms) var(--ease-out, cubic-bezier(.23, 1, .32, 1)) both; }
  .baking-card .baking-ingredients li, .baking-card .baking-method li { animation: baking-row-in var(--dur, 320ms) var(--ease-out, cubic-bezier(.23, 1, .32, 1)) both; }
  .baking-card .baking-ingredients li:nth-child(2), .baking-card .baking-method li:nth-child(2) { animation-delay: var(--stagger, 60ms); }
  .baking-card .baking-ingredients li:nth-child(3), .baking-card .baking-method li:nth-child(3) { animation-delay: calc(var(--stagger, 60ms) + 40ms); }
  .baking-card .baking-ingredients li:nth-child(n+4), .baking-card .baking-method li:nth-child(n+4) { animation-delay: calc(var(--stagger, 60ms) + 70ms); }
}
@keyframes baking-title-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
@keyframes baking-row-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
.invite-station:has(.baking-card) .station-link { display: inline-flex; align-items: center; min-height: 44px; color: var(--red); text-decoration-color: color-mix(in srgb, var(--red) 35%, transparent); }
.invite-station:has(.baking-card) .station-link:active { color: var(--red-dark); }
@media (hover: hover) and (pointer: fine) {
  .invite-station:has(.baking-card) .station-link:hover { color: var(--red-dark); text-decoration-color: currentColor; }
}
@media (prefers-reduced-motion: no-preference) {
  .invite-station:has(.baking-card) .station-link { transition: color 140ms ease, transform 140ms var(--ease-out, cubic-bezier(.23, 1, .32, 1)); }
  .invite-station:has(.baking-card) .station-link:active { transform: scale(.97); }
}
`;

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
    <article className="baking-card">
      <style href="baking-card" precedence="default">{css}</style>
      <header className="baking-header">
        <p className="baking-for">For the family dinner</p>
        <h3 className="baking-title">{recipe.title}</h3>
        <p className="baking-meta">
          <strong>Serves {recipe.servings}</strong><span aria-hidden="true">·</span>About {recipe.minutes} minutes
        </p>
      </header>
      {full && (
        <>
          <div className="baking-layout">
            <section>
              <h4 className="baking-section-title">Ingredients</h4>
              <ul role="list" className="baking-ingredients">
                {recipe.ingredients.map(([quantity, ingredient]) => (
                  <li key={ingredient}><strong>{quantity}</strong><span>{ingredient}</span></li>
                ))}
              </ul>
            </section>
            <section>
              <h4 className="baking-section-title">Method</h4>
              <ol className="baking-method">
                {recipe.steps.map((step) => <li key={step}><span>{step}</span></li>)}
              </ol>
            </section>
          </div>
          <p className="baking-note"><strong>Kitchen note:</strong> For allergies, verify package labels and use clean utensils and surfaces to avoid cross-contact.</p>
        </>
      )}
    </article>
  );
}

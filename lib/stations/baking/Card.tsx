import type { CSSProperties } from 'react';
import type { CardProps } from '../types';
import { buildBakingInput, checkRecipe, type BakingOutput } from './check';
import { templateRecipe } from './generate';
import { recipes } from './recipes';

const red = '#891d2d';
const pine = '#1d4a37';
const rule = '1px solid #dfcbb2';
const label: CSSProperties = {
  color: pine,
  fontSize: '.72rem',
  fontWeight: 750,
  letterSpacing: '.12em',
  textTransform: 'uppercase',
};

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
    <article style={{
      marginBlock: 14,
      padding: 'clamp(14px, 4vw, 24px)',
      color: '#2b1b15',
      background: 'linear-gradient(145deg, #fffaf1, #f5ead7)',
      border: rule,
      borderBlockStart: `4px solid ${pine}`,
      borderRadius: 8,
      boxShadow: '0 4px 12px rgb(75 45 20 / 9%)',
      overflowWrap: 'anywhere',
    }}>
      <header>
        <p style={{ ...label, marginBlock: '0 7px' }}><span aria-hidden="true">✦ </span>For the family dinner</p>
        <h3 style={{
          color: red,
          font: 'italic 700 clamp(1.48rem, 5vw, 2.1rem)/1.08 Georgia, serif',
          marginBlock: '0 12px',
        }}>
          {recipe.title}
        </h3>
        <p style={{
          borderBlockStart: rule,
          paddingBlockStart: 8,
          margin: 0,
          color: '#5f4a3e',
          fontSize: '.87rem',
        }}>
          <strong>Serves {recipe.servings}</strong> <span aria-hidden="true">·</span> About {recipe.minutes} minutes
        </p>
      </header>
      {full && (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px 24px', marginBlock: '20px' }}>
            <section style={{ flex: '1 1 11rem', minWidth: 0 }}>
              <h4 style={{ ...label, color: red, marginBlock: '0 6px' }}>Ingredients</h4>
              <ul role="list" style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '.95rem' }}>
                {recipe.ingredients.map(([quantity, ingredient]) => (
                  <li key={ingredient} style={{
                    display: 'grid',
                    gridTemplateColumns: '3.4rem minmax(0, 1fr)',
                    gap: 8,
                    paddingBlock: 5,
                    borderBlockEnd: '1px dotted #cdbba8',
                  }}>
                    <strong style={{ color: pine, fontVariantNumeric: 'tabular-nums' }}>{quantity}</strong>
                    <span>{ingredient}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section style={{ flex: '1.5 1 15rem', minWidth: 0 }}>
              <h4 style={{ ...label, color: red, marginBlock: '0 6px' }}>Method</h4>
              <ol style={{ margin: 0, paddingInlineStart: '1.4em', color: red, fontWeight: 700 }}>
                {recipe.steps.map((step) => (
                  <li key={step} style={{ marginBlockEnd: 8, paddingInlineStart: 4 }}>
                    <span style={{ color: '#2b1b15', fontWeight: 400 }}>{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
          <p style={{
            margin: 0,
            padding: '10px 12px',
            background: '#eef3ec',
            borderInlineStart: `3px solid ${pine}`,
            color: pine,
            fontSize: '.85rem',
          }}>
            <strong>Kitchen note:</strong> For allergies, verify package labels and use clean utensils and surfaces to avoid cross-contact.
          </p>
        </>
      )}
    </article>
  );
}

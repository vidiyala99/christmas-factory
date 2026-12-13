import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { newFamily } from '../../family';
import { applyProfile } from '../../profile';
import { DIETS } from '../../types';
import { BakingCard } from './Card';
import { buildBakingInput, checkRecipe } from './check';
import { templateRecipe } from './generate';

function fixture() {
  const family = newFamily(['Nova', 'Pip', 'Kit'], () => 0);
  const [person, guest, another] = family.people;
  applyProfile(family, person, 'loves baking, makes the best apple pie, remember when we missed the last train');
  applyProfile(family, guest, 'nut allergy, egg allergy, likes music');
  applyProfile(family, another, 'gluten-free, dairy-free, vegan, likes anime');
  return { family, person, guest, another, personId: person.id };
}

describe('baking recipe check', () => {
  it('accepts an apple pie adaptation for all supported diets together', () => {
    const ctx = fixture();
    ctx.guest.profile!.diet.push('Vegetarian');
    const input = buildBakingInput(ctx.family, ctx.personId);
    expect(input).toEqual({ dish: 'apple pie', interests: ['baking'], diets: [...DIETS] });
    const output = templateRecipe(input!);
    expect(output).toEqual({ recipeId: 'apple-pie-crisp' });
    expect(checkRecipe(output, ctx)).toEqual({ ok: true });
  });

  it('blocks gluten and dairy conflicts from another guest', () => {
    const ctx = fixture();
    expect(checkRecipe({ recipeId: 'classic-apple-crumble' }, ctx)).toEqual({
      ok: false,
      reasons: [
        'wheat flour conflicts with Gluten-free.',
        'unsalted butter conflicts with Dairy-free.',
        'unsalted butter conflicts with Vegan.',
      ],
    });
  });

  it('blocks nut and egg conflicts', () => {
    const ctx = fixture();
    expect(checkRecipe({ recipeId: 'almond-cookies' }, ctx)).toEqual({
      ok: false,
      reasons: ['ground almonds conflicts with Nut allergy.', 'eggs conflicts with Egg allergy.', 'eggs conflicts with Vegan.'],
    });
  });

  it('blocks meat for a vegetarian guest', () => {
    const ctx = fixture();
    ctx.another.profile!.diet = ['Vegetarian'];
    expect(checkRecipe({ recipeId: 'rosemary-chicken' }, ctx)).toEqual({
      ok: false,
      reasons: ['chicken thighs conflicts with Vegetarian.'],
    });
  });

  it('blocks an unknown or malformed recipe', () => {
    const ctx = fixture();
    for (const output of [null, {}, { recipeId: 'wheat tart' }, { recipeId: 'constructor' }]) {
      expect(checkRecipe(output, ctx)).toEqual({ ok: false, reasons: ['Recipe is not in the checked catalog.'] });
    }
  });

  it('uses a checked adaptation instead of rendering stale ingredients after a guest joins', () => {
    const { family, person, another, personId } = fixture();
    family.people.pop();
    const output = templateRecipe(buildBakingInput(family, personId)!);
    expect(output).toEqual({ recipeId: 'classic-apple-crumble' });
    family.people.push(another);
    const html = renderToStaticMarkup(createElement(BakingCard, {
      output,
      family,
      person,
      full: true,
    }));
    expect(html).toContain('Apple pie-inspired cinnamon crisp');
    expect(html).toContain('certified gluten-free rolled oats');
    expect(html).not.toContain('wheat flour');
    expect(html).not.toContain('unsalted butter');
  });
});

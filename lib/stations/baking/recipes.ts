import type { Diet } from '../../types';

const meat: Diet[] = ['Vegetarian', 'Vegan'];
const dairy: Diet[] = ['Dairy-free', 'Vegan'];

// Only these exact foods can appear in a recipe. Brand-specific blends and substitutes are not interchangeable.
export const ingredientRestrictions = {
  apples: [], 'brown sugar': [], cinnamon: [], cornstarch: [], lemon: [],
  'certified gluten-free rolled oats': [], 'sunflower oil': [], salt: [],
  'wheat flour': ['Gluten-free'], 'unsalted butter': dairy,
  potatoes: [], rosemary: [], 'olive oil': [],
  carrots: [], 'maple syrup': [],
  pears: [], ginger: [],
  'ground almonds': ['Nut allergy'], eggs: ['Egg allergy', 'Vegan'],
  'white sugar': [], 'chicken thighs': meat,
} satisfies Record<string, Diet[]>;

type Ingredient = keyof typeof ingredientRestrictions;
type Recipe = {
  title: string;
  matches: string[];
  servings: number;
  minutes: number;
  ingredients: [quantity: string, ingredient: Ingredient][];
  steps: string[];
};

export const recipes = {
  'rosemary-potatoes': {
    title: 'Crispy rosemary potatoes',
    matches: ['potatoes', 'potato', 'roast', 'savory', 'savoury', 'cooking', 'food', 'recipes'],
    servings: 6,
    minutes: 55,
    ingredients: [['2 lb', 'potatoes'], ['3 tbsp', 'olive oil'], ['1 tbsp', 'rosemary'], ['1 tsp', 'salt']],
    steps: [
      'Heat the oven to 425°F (220°C). Cut the potatoes into 1-inch pieces and chop the rosemary.',
      'Toss the potatoes with the oil, rosemary, and salt. Spread in a single layer on a baking sheet.',
      'Roast for 35 to 45 minutes, turning halfway through, until crisp and tender.',
    ],
  },
  'classic-apple-crumble': {
    title: 'Buttery apple crumble',
    matches: ['apple pie', 'apple crumble', 'apple crisp', 'apples', 'apple', 'baking', 'dessert'],
    servings: 6,
    minutes: 55,
    ingredients: [
      ['6', 'apples'], ['½ cup', 'brown sugar'], ['1 tsp', 'cinnamon'],
      ['1 cup', 'wheat flour'], ['½ cup', 'unsalted butter'], ['¼ tsp', 'salt'],
    ],
    steps: [
      'Heat the oven to 375°F (190°C). Slice the apples and toss with half the sugar and the cinnamon. Spread in an 8-inch baking dish.',
      'Mix the flour, remaining sugar, and salt. Rub in the cold cubed butter until crumbly, then scatter over the fruit.',
      'Bake for 35 to 40 minutes, until the topping is golden and the apples are tender.',
    ],
  },
  'apple-pie-crisp': {
    title: 'Apple pie-inspired cinnamon crisp',
    matches: ['apple pie', 'apple crumble', 'apple crisp', 'apples', 'apple', 'baking', 'dessert'],
    servings: 6,
    minutes: 55,
    ingredients: [
      ['6', 'apples'], ['½ cup', 'brown sugar'], ['1 tsp', 'cinnamon'], ['1 tbsp', 'cornstarch'], ['1', 'lemon'],
      ['1¼ cups', 'certified gluten-free rolled oats'], ['¼ cup', 'sunflower oil'], ['¼ tsp', 'salt'],
    ],
    steps: [
      'Heat the oven to 375°F (190°C). Slice the apples and toss with half the sugar, the cinnamon, cornstarch, and 1 tablespoon of lemon juice. Spread in an 8-inch baking dish.',
      'Mix the oats, remaining sugar, oil, and salt. Scatter over the apples.',
      'Bake for 35 to 40 minutes, until the fruit bubbles and the topping is golden.',
    ],
  },
  'maple-carrots': {
    title: 'Maple-roasted carrots',
    matches: ['carrots', 'carrot', 'vegetables', 'maple'],
    servings: 6,
    minutes: 40,
    ingredients: [['2 lb', 'carrots'], ['2 tbsp', 'olive oil'], ['2 tbsp', 'maple syrup'], ['½ tsp', 'salt']],
    steps: [
      'Heat the oven to 425°F (220°C). Cut the carrots into similar-sized sticks.',
      'Toss with oil and salt and roast on a baking sheet for 20 minutes.',
      'Toss with the maple syrup and roast for 8 to 12 minutes more, until tender.',
    ],
  },
  'ginger-pears': {
    title: 'Maple-ginger baked pears',
    matches: ['pear', 'pears', 'fruit', 'ginger'],
    servings: 6,
    minutes: 45,
    ingredients: [['3', 'pears'], ['3 tbsp', 'maple syrup'], ['½ tsp', 'ginger'], ['1', 'lemon']],
    steps: [
      'Heat the oven to 375°F (190°C). Halve and core the pears, then arrange cut-side up in a baking dish.',
      'Mix the syrup with ground ginger and 1 tablespoon of lemon juice, then spoon over the pears.',
      'Bake for 25 to 35 minutes until tender, spooning the pan juices over the pears before serving.',
    ],
  },
  'almond-cookies': {
    title: 'Chewy almond cookies',
    matches: ['almond cookies', 'cookies', 'cookie', 'biscuits'],
    servings: 6,
    minutes: 35,
    ingredients: [['2 cups', 'ground almonds'], ['½ cup', 'white sugar'], ['2', 'eggs'], ['¼ tsp', 'salt']],
    steps: [
      'Heat the oven to 325°F (165°C). Line a baking sheet with parchment.',
      'Stir the ground almonds, sugar, salt, and eggs together. Scoop 12 mounds, space them apart, and flatten slightly.',
      'Bake for 16 to 20 minutes, until the edges are golden and the centers are set. Cool on the tray.',
    ],
  },
  'rosemary-chicken': {
    title: 'Lemon-rosemary roast chicken',
    matches: ['roast chicken', 'chicken', 'roast turkey', 'turkey'],
    servings: 6,
    minutes: 55,
    ingredients: [
      ['6 bone-in', 'chicken thighs'], ['1', 'lemon'], ['2 tbsp', 'olive oil'], ['1 tbsp', 'rosemary'], ['1 tsp', 'salt'],
    ],
    steps: [
      'Heat the oven to 425°F (220°C). Mix the oil, chopped rosemary, salt, and the juice and zest of the lemon.',
      'Coat the chicken in the mixture and arrange skin-side up in a roasting pan.',
      'Roast for 35 to 45 minutes, until the thickest part of each thigh reaches 165°F (74°C) without touching bone.',
    ],
  },
} satisfies Record<string, Recipe>;

export type RecipeId = keyof typeof recipes;
export const recipeIds = Object.keys(recipes) as RecipeId[];

export function isRecipeId(id: unknown): id is RecipeId {
  return typeof id === 'string' && Object.hasOwn(recipes, id);
}

export function dietConflicts(id: RecipeId, diets: readonly Diet[]): string[] {
  return recipes[id].ingredients.flatMap(([, ingredient]: [string, Ingredient]) =>
    (ingredientRestrictions[ingredient] as readonly Diet[])
      .filter((diet) => diets.includes(diet))
      .map((diet) => `${ingredient} conflicts with ${diet}.`),
  );
}

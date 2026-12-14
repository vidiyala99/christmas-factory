import { describe, expect, it } from 'vitest';
import { MAX_GIFT_IDEAS_CHARS, MAX_SELF_INTEREST_CHARS, parseAdditions } from '../lib/additions';

function form(entries: Record<string, string | string[]>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    for (const item of Array.isArray(value) ? value : [value]) data.append(key, item);
  }
  return data;
}

describe('parseAdditions', () => {
  it('stores only the recipient\'s selected and typed values', () => {
    const result = parseAdditions(form({
      selfLikes: ['Games', 'Music'],
      selfInterests: '  football and   trail running ',
      selfDiet: 'Vegan',
      giftIdeas: ' A wool scarf ',
    }));
    expect(result).toEqual({ data: {
      likes: ['Games', 'Music'],
      interests: 'football and trail running',
      diet: ['Vegan'],
      giftIdeas: 'A wool scarf',
    } });
    expect(result).not.toHaveProperty('data.updatedAt');
    expect(result).not.toHaveProperty('data.budget');
    expect(result).not.toHaveProperty('data.relation');
  });

  it('allows a diet-only addition without inventing interests', () => {
    expect(parseAdditions(form({ selfDiet: 'Nut allergy' }))).toEqual({ data: {
      likes: [], interests: '', diet: ['Nut allergy'], giftIdeas: '',
    } });
  });

  it('rejects an empty submission', () => {
    expect(parseAdditions(new FormData())).toEqual({ error: 'Add an interest, diet, or gift idea first.' });
  });

  it('enforces the text limits', () => {
    expect(parseAdditions(form({ selfInterests: 'x'.repeat(MAX_SELF_INTEREST_CHARS + 1) }))).toEqual({
      error: `Keep your interests to ${MAX_SELF_INTEREST_CHARS} characters.`,
    });
    expect(parseAdditions(form({ giftIdeas: 'x'.repeat(MAX_GIFT_IDEAS_CHARS + 1) }))).toEqual({
      error: `Keep gift ideas to ${MAX_GIFT_IDEAS_CHARS} characters.`,
    });
  });
});

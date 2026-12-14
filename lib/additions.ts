import { DIETS, LIKES, type Diet, type Like, type SelfReportedProfile } from './types';

export const MAX_SELF_INTEREST_CHARS = 120;
export const MAX_GIFT_IDEAS_CHARS = 280;

export type ParsedAdditions = Omit<SelfReportedProfile, 'updatedAt'>;

function text(formData: FormData, key: string, max: number): string {
  return String(formData.get(key) ?? '').replace(/\s+/g, ' ').trim().slice(0, max + 1);
}

/** Only values explicitly supplied by the recipient are stored; no profile fields are inferred. */
export function parseAdditions(formData: FormData): { data: ParsedAdditions } | { error: string } {
  const likes = formData.getAll('selfLikes').map(String).filter((x): x is Like => (LIKES as readonly string[]).includes(x));
  const diet = formData.getAll('selfDiet').map(String).filter((x): x is Diet => (DIETS as readonly string[]).includes(x));
  const interests = text(formData, 'selfInterests', MAX_SELF_INTEREST_CHARS);
  const giftIdeas = text(formData, 'giftIdeas', MAX_GIFT_IDEAS_CHARS);

  if (interests.length > MAX_SELF_INTEREST_CHARS) return { error: `Keep your interests to ${MAX_SELF_INTEREST_CHARS} characters.` };
  if (giftIdeas.length > MAX_GIFT_IDEAS_CHARS) return { error: `Keep gift ideas to ${MAX_GIFT_IDEAS_CHARS} characters.` };
  if (!likes.length && !interests && !diet.length && !giftIdeas) {
    return { error: 'Add an interest, diet, or gift idea first.' };
  }

  return { data: { likes, interests, diet, giftIdeas } };
}

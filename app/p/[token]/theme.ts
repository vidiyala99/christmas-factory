import type { Like, Person } from '../../../lib/types';

export type InviteTheme = 'recipe' | 'match' | 'adventure' | 'parcel';

/**
 * Picks the invite's visual theme from interests and likes the organizer recorded in the
 * person's line. Nothing is inferred beyond keyword matches on that recorded text; anyone
 * without a match gets the classic wrapped parcel.
 */
const THEME_WORDS: [RegExp, InviteTheme][] = [
  [/\b(bak\w*|cook\w*|food|kitchen|recipes?|chef|cake|cookies?|pies?)\b/i, 'recipe'],
  [/\b(football|soccer|rugby|cricket|tennis|matches|match)\b/i, 'match'],
  [/\b(anime|manga|games?|gaming|comics?|cosplay|quest)\b/i, 'adventure'],
];

const THEME_LIKES: Partial<Record<Like, InviteTheme>> = { Cooking: 'recipe', Games: 'adventure' };

export function inviteTheme(person: Person): InviteTheme {
  const profile = person.profile;
  if (!profile) return 'parcel';
  const words = [...profile.interests, profile.dish ?? ''].join(' ');
  for (const [re, theme] of THEME_WORDS) if (re.test(words)) return theme;
  for (const like of profile.likes) {
    const theme = THEME_LIKES[like];
    if (theme) return theme;
  }
  return 'parcel';
}

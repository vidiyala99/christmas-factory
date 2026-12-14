import { currentLead, personalizationInterestsOf } from '../../../lib/personalization';
import type { Family, Person } from '../../../lib/types';

export type InviteTheme = 'recipe' | 'match' | 'adventure' | 'parcel';

/**
 * Picks the invite's visual theme from the same signal that orders it: the person's lead
 * station (see lib/lead.ts). Baking leads to the recipe book. Otherwise the stemmed
 * interests decide: match-day words (football, tennis, …) give the match-day ticket,
 * quest words (anime, games, …) the holiday quest, checked in that order. The plans
 * station leads with these same interests, so theme and content still agree; everyone
 * else gets the classic wrapped parcel.
 */
const MATCH_WORDS = /(football|soccer|rugby|cricket|tennis|match)/;
const QUEST_WORDS = /(anime|manga|games?|gaming|comics?|cosplay|quest)/;

export function inviteTheme(family: Family, person: Person, lead = currentLead(family, person)): InviteTheme {
  if (lead === 'baking') return 'recipe';
  const interests = personalizationInterestsOf(family, person).join(' ');
  if (MATCH_WORDS.test(interests)) return 'match';
  if (QUEST_WORDS.test(interests)) return 'adventure';
  return 'parcel';
}

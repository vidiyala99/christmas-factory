import { interestsOf } from '../../../lib/lead';
import type { Family, Person } from '../../../lib/types';

export type InviteTheme = 'recipe' | 'match' | 'adventure' | 'parcel';

/**
 * Picks the invite's visual theme from the same signal that orders it: the person's lead
 * station (see lib/lead.ts). Baking leads to the recipe book; the plans station leads to
 * a match-day ticket or a holiday quest, chosen from the stemmed interests that won the
 * lead. Everything else gets the classic wrapped parcel, so theme and content agree.
 */
const MATCH_WORDS = /(football|soccer|rugby|cricket|tennis|match)/;
const QUEST_WORDS = /(anime|manga|games?|gaming|comics?|cosplay|quest)/;

export function inviteTheme(family: Family, person: Person): InviteTheme {
  if (person.lead === 'baking') return 'recipe';
  if (person.lead === 'plans') {
    const interests = interestsOf(family, person.id).join(' ');
    if (MATCH_WORDS.test(interests)) return 'match';
    if (QUEST_WORDS.test(interests)) return 'adventure';
  }
  return 'parcel';
}

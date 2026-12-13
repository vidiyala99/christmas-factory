import type { CheckResult } from '../../check';
import type { StationCtx } from '../types';
import { activitiesFor } from './activities';
import { plansSchema, type PlansInput } from './generate';

const pairWording = /\b(?:secret[\s-]*santa|giftees?|gifters?|(?:gives?|giving|gift(?:s|ing)?|presents?)\s+(?:\w+\s+){0,2}to|(?:buys?|buying)\s+for)\b/iu;

export function plansInput({ family, personId }: StationCtx): PlansInput | null {
  const person = family.people.find((member) => member.id === personId);
  const interests = [...new Set(person?.profile?.interests.filter((interest) => interest.trim() && !pairWording.test(interest)))];
  const companions = family.people.filter((member) => member.id !== personId)
    .map(({ id, name }) => ({ id, name }));
  return interests.length && companions.length ? { interests, companions } : null;
}

export function checkPlans(output: unknown, ctx: StationCtx): CheckResult {
  const input = plansInput(ctx);
  if (!input) return { ok: false, reasons: ['No eligible interests or family companions for this invite.'] };
  const parsed = plansSchema.safeParse(output);
  if (!parsed.success) {
    return { ok: false, reasons: ['Provide two or three plans with only an interest, a known activity, and one to three companion IDs each.'] };
  }

  const reasons: string[] = [];
  const roster = new Set(input.companions.map(({ id }) => id));
  const activities = new Set<string>();
  parsed.data.plans.forEach(({ interest, activity, companionIds }, i) => {
    const label = `Plan ${i + 1}`;
    if (!input.interests.includes(interest)) {
      reasons.push(`${label} must cite one of this person's interests without pairing language.`);
    } else if (!activitiesFor(interest).includes(activity)) {
      reasons.push(`${label} uses an activity that does not match the cited interest.`);
    }
    if (activities.has(activity)) reasons.push(`${label} repeats an activity.`);
    activities.add(activity);
    if (companionIds.some((id) => !roster.has(id))) reasons.push(`${label} includes someone outside the companion roster.`);
    if (new Set(companionIds).size !== companionIds.length) reasons.push(`${label} repeats a companion.`);
  });
  return reasons.length ? { ok: false, reasons } : { ok: true };
}

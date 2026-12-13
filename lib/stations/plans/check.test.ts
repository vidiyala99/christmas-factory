import { describe, expect, it } from 'vitest';
import { newFamily } from '../../family';
import { applyProfile } from '../../profile';
import { checkPlans } from './check';
import { plans } from './index';

function fixture(line = 'loves anime and trail running and board games') {
  const family = newFamily(['Ozzie', 'Rufus', 'Barnaby']);
  const [me, rufus, barnaby] = family.people;
  applyProfile(family, me, line);
  applyProfile(family, rufus, 'loves jazz');
  const ctx = { family, personId: me.id };
  const valid = {
    plans: [
      { interest: 'anime', activity: 'screening', companionIds: [rufus.id] },
      { interest: 'board games', activity: 'gameNight', companionIds: [barnaby.id] },
    ],
  };
  return { family, me, rufus, barnaby, ctx, valid };
}

describe('plans station', () => {
  it('accepts two distinct activities citing the recipient’s interests and family companions', () => {
    const { ctx, valid } = fixture();
    expect(checkPlans(valid, ctx)).toEqual({ ok: true });
  });

  it('rejects an invented companion and an interest belonging to someone else', () => {
    const { ctx, valid } = fixture();
    valid.plans[0] = { interest: 'jazz', activity: 'playlist', companionIds: ['outsider'] };
    expect(checkPlans(valid, ctx)).toEqual({
      ok: false,
      reasons: [
        "Plan 1 must cite one of this person's interests without pairing language.",
        'Plan 1 includes someone outside the companion roster.',
      ],
    });
  });

  it('rejects pairing prose even if the rest of the plan is valid', () => {
    const { ctx, valid } = fixture();
    expect(checkPlans({
      plans: [{ ...valid.plans[0], detail: 'Ozzie is Secret Santa for Rufus' }, valid.plans[1]],
    }, ctx)).toMatchObject({ ok: false });
  });

  it('rejects pairing wording from a purported interest', () => {
    const { ctx, valid } = fixture('anime, Ozzie buys for Rufus, board games');
    valid.plans[0] = { ...valid.plans[0], interest: 'ozzie buys for rufus' };
    expect(checkPlans(valid, ctx)).toMatchObject({ ok: false });
  });

  it('rejects the wrong count, unrelated activities, and repeated companions', () => {
    const { ctx, valid, rufus } = fixture();
    expect(checkPlans({ plans: valid.plans.slice(0, 1) }, ctx)).toMatchObject({ ok: false });
    valid.plans[0] = { interest: 'anime', activity: 'loop', companionIds: [rufus.id, rufus.id] };
    expect(checkPlans(valid, ctx)).toEqual({
      ok: false,
      reasons: ['Plan 1 uses an activity that does not match the cited interest.', 'Plan 1 repeats a companion.'],
    });
  });

  it('passes only recipient interests and a roster to the generator, and builds three checked plans', async () => {
    const { family, me, ctx, rufus, barnaby } = fixture();
    const input = plans.buildInput(family, me.id)!;
    expect(input).toEqual({
      interests: ['anime', 'trail running', 'board games'],
      companions: [{ id: rufus.id, name: 'Rufus' }, { id: barnaby.id, name: 'Barnaby' }],
    });
    const output = await plans.generate(input, []);
    expect(output.plans.map(({ interest, activity }) => [interest, activity])).toEqual([
      ['anime', 'screening'], ['trail running', 'loop'], ['board games', 'gameNight'],
    ]);
    expect(plans.check(output, ctx)).toEqual({ ok: true });
  });

  it('uses two different activities for an unlisted hobby and skips profiles without free interests', async () => {
    const { family, me, ctx } = fixture('loves stamp collecting');
    const output = await plans.generate(plans.buildInput(family, me.id)!, []);
    expect(output.plans.map(({ interest, activity }) => [interest, activity])).toEqual([
      ['stamp collecting', 'showAndTell'], ['stamp collecting', 'tryIt'],
    ]);
    expect(plans.relevance?.(family, me.id)).toBeGreaterThan(0);
    expect(plans.check(output, ctx)).toEqual({ ok: true });
    applyProfile(family, me, 'vegetarian, $20');
    expect(plans.buildInput(family, me.id)).toBeNull();
  });
});

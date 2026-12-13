# Christmas Factory: build plan for Factory sessions (submit by 17:45 PT, aim 17:35)

Everything a Droid needs is in this repo: BRIEF.md (the app), STATIONS.md (stations, unwrap, invite cards),
PHASE2.md (Board + writer/checker Droids). Vercel builds every PR to a preview URL and main to production.

Step 1 (shared contract) is merged: organizer one-liners -> profiles, the station registry, the checked station
loop in lib/factory.ts, lead selection, /p/<token>/<station> pages and one-tap RSVP. Steps 2-6 and `plans` run at
the same time as one Workstream: one orchestrator Droid, one worker per step, each on its own branch from main.

## Rules for every worker
- Only touch the files your step names. Station workers add one folder `lib/stations/<id>/` and exactly one line
  in `lib/stations/index.ts` (append after the last entry). Do not edit lib/factory.ts, lib/lead.ts, lib/types.ts.
- A station = `Station<I, O>` from lib/stations/types.ts: `buildInput` returns only the data this station may use
  for this person (null when it does not apply), `check` is deterministic (no model), `Card` renders the output
  (`full` is true on /p/<token>/<id>). Generate with the AI Gateway when `hasGatewayCredentials()` is true, else a
  deterministic template; both go through the same check. Copy the pattern in lib/stations/santa/.
- Never reveal who gives to whom outside the santa and shopping stations of the giver's own invite.
- `npm test` and `npx tsc --noEmit` pass, `npm run seed` reports nothing blocked (FAMILY_SANTA_GENERATOR=template).
- Open a PR against main. Merge only when tests pass and the Vercel preview works signed out.

## Steps (one worker each)
2. Unwrap design: "Restyle /p/[token] and /p/[token]/[station] in the direction of design/<pick>.html, using the
   real data and station Cards. Build the Unwrap reveal in STATIONS.md (lead first, only checked content,
   prefers-reduced-motion). Carry the palette and type to the home and organizer pages. PR 'design: unwrap'."
3. Station shopping: "Build station 'shopping' from STATIONS.md in lib/stations/shopping/ plus its one registry
   line. Tests for its check (one pass, one fail). PR 'station: shopping'."
4. Station baking: same prompt with 'baking' (uses profile.diet of everyone, profile.dish of this person).
5. Station tree: same prompt with 'tree' (uses profile.relation; only people in the family).
6. Station plans: same prompt with 'plans' (2-3 plans from the person's free interests, tags cover common hobbies).
7. Invite cards: "Build the Invite cards section of STATIONS.md (next/og at app/p/[token]/opengraph-image.tsx,
   shows the name and a hint of the lead station, never a secret). PR 'invite cards'."
8. Phase 2 (only if steps 2-7 are merged by 16:00): "Build PHASE2.md. PR 'factory run: Board + writer/checker'."

16:30 freeze, record the 3-minute video (story: everyone flies home; the organizer types one line per person; each
invite opens with what that person loves; one-tap RSVP; the checker catches a leaked secret; what Factory did vs
what Vercel did). 17:35 submit on community.vercel.com/hackathons/sleigh-the-backlog with roster, live URL, steps,
video, challenge timestamps (Best use of Factory Primitives, Best use of Vercel Board if step 8 is in).

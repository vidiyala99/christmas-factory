# Christmas Factory (Sleigh the Backlog, 2026-12-13, submit by 17:45 PT)

Everyone flies home for Christmas. **One person, the organizer, brings everyone together.** They already know the
family, so nobody else has to type anything: the organizer writes one line per person ("Mum: loves baking,
vegetarian, always burns the turkey, $50"), and the factory builds each person a **personalized invite**: a page that
leads with what that person cares about most (Mum's opens with baking, a cousin who loves anime opens with an anime
night, an uncle who loves football opens with the match), plus their Secret Santa giftee, a dinner recipe safe for
everyone, their family tree, and "remember when" cards made only from what the organizer wrote. A checker blocks any
invite that leaks a secret, invents a fact, or breaks a diet or a budget. The organizer approves before links go out.
The recipient's only action is one tap: "I'm in".

## Stack (keep it small)
- Next.js (App Router, TypeScript) deployed on Vercel. No database: store state in Vercel Blob if a token is set,
  else a local JSON file under `.data/` (demo fallback). One `lib/store.ts` hides which.
- Text comes from the Vercel AI SDK through **Vercel AI Gateway** (`ai` package, model string
  `anthropic/claude-haiku-5.5` default, env `AI_GATEWAY_API_KEY` locally, OIDC on Vercel). Every AI step has a
  deterministic offline fallback, and every output goes through a deterministic check.
- No auth. Each person's link is `/p/<token>` (random 16-char token); organizer view is `/o/<orgToken>`.

## Screens
1. `/` : "Who's coming home?" One line per person, `Name: what you know about them` (3-20 lines; a bare name is
   fine). One button. Creates the family, turns each line into a profile (see "Profiles"), draws Secret Santa pairs
   (derangement: nobody gets themself), builds every invite, redirects to `/o/<orgToken>`.
2. `/o/<orgToken>` organizer: list of people with status (needs info / invite ready / blocked), what the factory
   understood about each person (profile chips) and what their invite leads with, RSVP state, copy-link per person,
   "Approve and send" (invites are hidden until approved), "Add someone" (late cousin, also one line).
3. `/p/<token>` : that person's invite once approved: a wrapped present they unwrap; the lead section first, then
   the other station cards; a one-tap "I'm in" RSVP. Festive but readable; works at 390px.
4. `/p/<token>/answer` : optional, not in the demo: the person can add to their own profile.

## Profiles (organizer line -> profile)
`lib/profile.ts`: `parseProfile(line, familyNames) -> Profile`:
`{ likes: Like[] (fixed chips), interests: string[] (free, lowercase: "baking", "anime", "football"), budget,
diet: Diet[], relation?, dish?, memory? }`. AI Gateway extracts it; offline, a keyword parser does. Check: every
interest, diet, dish and memory word must come from the organizer's line (no invented facts); unknown fields stay
empty. Defaults: budget $50, no diet.

## The factory (generate + check), per person
Every registered station (see STATIONS.md) runs per person through the same loop: generate -> check -> retry once
with the reasons -> `blocked` with the reasons shown to the organizer. The lead section is the station whose tags
best match the person's interests and likes (deterministic score, ties -> santa).

`lib/check.ts` (deterministic, no model), for the Secret Santa section:
1. Secrecy: names exactly one giftee, the assigned one. No other person's giftee or gifter appears anywhere.
2. Names: every person name is in the family list.
3. No invented memories: every memory card cites a memory id that exists and involves this person; card text shares
   key words with its source (simple overlap check).
4. Budget: every gift idea has a price <= budget.

## Second input (demo moment)
"Add someone" re-draws pairs minimally (insert the new person into the cycle) and rebuilds only the invites that
changed; the organizer view shows which were rebuilt.

## Demo data
`scripts/seed.ts` creates a made-up family of 8 (no real people) from one organizer line each, so the demo shows
invites instantly, each leading with something different.

## Done when
- `npm test` passes. `npm run build` passes.
- Deployed to Vercel; on the preview, signed out: type lines -> organizer view -> approve -> open an invite -> RSVP.

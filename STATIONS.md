# Christmas Factory: stations (built in parallel by Factory cloud Droids)

Name: **Christmas Factory** everywhere the app shows a name (was Family Santa Factory).
Each family member's page is their **present**: they open it and it **unwraps** in front of them.

## Shared contract (built first, by one Droid, before the parallel ones start)
- `lib/stations/types.ts`:
  `Station = { id, title, emoji, buildInput(family, personId) -> input | null, generate(input, feedback[]) -> output,
  check(output, ctx) -> CheckResult, Card: React component that renders the output }`.
- `lib/stations/index.ts`: registry array. Each station Droid adds exactly one line here and one folder
  `lib/stations/<id>/` (generate.ts, check.ts, Card.tsx, check.test.ts). Nothing else shared is edited.
- `lib/factory.ts` runs every registered station per person through the same loop: generate -> check -> retry once
  with reasons -> `blocked` with reasons. The Secret Santa page becomes station `santa`.
- Answer screen gets 3 more optional quick questions, added once here so stations never edit it:
  diet/allergies chips (None, Vegetarian, Vegan, Gluten-free, Nut allergy, Dairy-free, Egg allergy),
  "How are you related to the organizer?" (chips: Parent, Sibling, Child, Grandparent, Cousin, Partner, Aunt/Uncle,
  In-law, Friend), favorite holiday dish (short text).

## Unwrap (AI SDK UI)
- Person page `/p/<token>` shows a wrapped present; tap "Unwrap" and the page streams in section by section
  (`streamObject` on the server via AI Gateway, `useObject` on the client). Checked output only: the stream shows
  sections of an already-checked page, or generation streams into a draft that is checked before the final reveal;
  a failing check never reaches the screen. Offline fallback: reveal the stored page with a staged animation.
- Respect `prefers-reduced-motion`.

## Invite cards (next/og)
- `/p/<token>/opengraph-image`: "🎁 <Name>, your present is ready to unwrap" on a festive card, so the link
  previews in the family group chat. Never shows the giftee or any secret.

## Stations (one cloud Droid each, in its own branch)
| id | Output on the person's page | Check (deterministic, unit-tested) |
|---|---|---|
| `shopping` | Private shopping plan for THEIR giftee: 3 items, price, where to buy, total | total <= budget; items match giftee likes; never rendered on the giftee's own page |
| `baking` | One recipe for the family dinner, from their favorite dish, safe for everyone | no ingredient matches any family member's listed allergy/diet (ingredient -> allergen table) |
| `tree` | Family tree view centered on them | only people and relations from the input; nobody invented, nobody missing |

Custom landing page = the person page itself, which shows every station's card.

## Done when (each station branch)
- `npm test` passes, including the station's check tests (one passing case, one failing case each).
- Station renders on the seed family at 390px and 1440px.
- PR opened against main; Vercel preview builds.

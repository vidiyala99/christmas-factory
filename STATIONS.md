# Christmas Factory: stations (built in parallel by Factory cloud Droids)

Each family member's invite is their **present**: they open it and it **unwraps** in front of them. Every section
of the invite is a **station**. The factory picks which station **leads** for each person from their interests.

## Shared contract (built first, by one Droid, before the parallel ones start)
- `lib/stations/types.ts`:
  `Station<I, O> = { id, title, emoji, tags: string[], buildInput(family, personId) -> I | null,
  generate(input, feedback[]) -> Promise<O>, check(output, ctx) -> CheckResult, Card: React component for O }`.
  `tags` are interest words the station serves (e.g. baking: baking, cooking, food, recipes).
- `lib/stations/index.ts`: registry array. Each station Droid adds exactly one line here and one folder
  `lib/stations/<id>/` (generate.ts, check.ts, Card.tsx, check.test.ts, index.ts). Nothing else shared is edited.
- `lib/factory.ts` runs every registered station per person through the same loop: generate -> check -> retry once
  with reasons -> `blocked` with reasons. The existing Secret Santa page becomes station `santa`.
- `lib/lead.ts`: `leadFor(family, personId, readyStations) -> stationId`: score = matches between the person's
  interests/likes and each station's tags (or the station's own `relevance`); ties -> the earlier station (`santa`). The invite renders the lead station first, the rest after.
- Organizer input: one line per person, parsed by `lib/profile.ts` into a Profile (`likes`, `interests`, `budget`,
  `diet`, `relation`, `dish`, `memory`), with a check that no field contains words absent from the line.
- One-tap RSVP on the invite (`rsvp: 'yes'` on the person), shown on the organizer view.

## Unwrap (AI SDK UI)
- Invite `/p/<token>` shows a wrapped present; tap "Unwrap" and the invite streams in section by section, lead
  first (`streamObject` on the server via AI Gateway, `useObject` on the client). Checked output only: a failing
  check never reaches the screen. Offline fallback: reveal the stored invite with a staged animation.
- Respect `prefers-reduced-motion`.

## Invite cards (next/og)
- `/p/<token>/opengraph-image`: "🎁 <Name>, you're coming home" on a festive card that hints at their lead
  section (e.g. a whisk for baking), so the link previews in the family group chat. Never shows the giftee or any
  secret.

## Stations (one cloud Droid each, in its own branch)
| id | tags | Output on the person's invite | Check (deterministic, unit-tested) |
|---|---|---|---|
| `shopping` | shopping, gifts | Private shopping plan for THEIR giftee: 3 items, price, where to buy, total | total <= budget; items match giftee likes; never rendered on the giftee's own invite |
| `baking` | baking, cooking, food, recipes | One recipe for the family dinner, from their favorite dish or interest, safe for everyone | no ingredient matches any family member's diet/allergy (ingredient -> allergen table) |
| `tree` | family, history, genealogy | Family tree view centered on them | only people and relations from the input; nobody invented, nobody missing |
| `plans` | any free interest (anime, football, hiking, games...) | 2-3 fun plans for the visit built around their top interests, with who from the family joins | every plan cites one of the person's interests; only family names; no secret pairs |

## Done when (each station branch)
- `npm test` passes, including the station's check tests (one passing case, one failing case each).
- Station renders on the seed family at 390px and 1440px.
- PR opened against main; Vercel preview builds.

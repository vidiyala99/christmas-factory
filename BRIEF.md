# Family Santa Factory (Sleigh the Backlog, 2026-12-13, submit by 17:45 PT)

Everyone flies home for Christmas. The organizer types the family's names; each person answers 3 quick questions
on their own link; the factory builds one page per person: their Secret Santa giftee with gift ideas, and a
"remember when" card made only from memories the family wrote. A checker blocks any page that leaks a secret or
invents a memory. The organizer approves before links go out.

## Stack (keep it small)
- Next.js (App Router, TypeScript) deployed on Vercel. No database: store state in Vercel Blob if a token is set,
  else a local JSON file under `.data/` (demo fallback). One `lib/store.ts` hides which.
- Page text comes from the Vercel AI SDK through **Vercel AI Gateway** (`ai` package, model string
  `anthropic/claude-haiku-5.5` default, env `AI_GATEWAY_API_KEY` locally, OIDC on Vercel).
- No auth. Each person's link is `/p/<token>` (random 16-char token); organizer view is `/o/<orgToken>`.

## Screens
1. `/` : one text input "Who's coming home?" (comma or newline separated names, 3-20 people), one button.
   Creates a family, draws Secret Santa pairs (derangement: nobody gets themself), redirects to `/o/<orgToken>`.
2. `/o/<orgToken>` organizer: list of people with status (waiting / answered / page ready / blocked), copy-link per
   person, "Approve and reveal" button (pages are hidden until approved), "Add someone" (late cousin).
3. `/p/<token>/answer` : 3 questions, mobile first, under 30 seconds:
   - "What would you love?" chips (Books, Cooking, Games, Tech, Music, Outdoors, Art, Cozy stuff) + optional 3 words
   - Budget: $20 / $50 / $100
   - "One memory with anyone in the family" free text, max 280 chars, plus who it's with (pick a name)
4. `/p/<token>` : that person's page once approved: greeting, their giftee's name, 3 gift ideas from the GIFTEE's
   likes within the GIFTER's budget, and "Remember when" cards = memories other people wrote that involve this
   person (and their own). Festive but readable; works at 390px.

## The factory (generation + check), per person
`lib/generate.ts`: builds the page JSON for one person from ONLY: their name, their giftee's name, the giftee's
likes, their budget, memories involving them (verbatim source text + author). The model may rephrase a memory warmly
but must cite which memory id each card came from.

`lib/check.ts` (deterministic, no model), runs on every generated page before it is saved:
1. Secrecy: the page names exactly one giftee, and it is this person's assigned giftee. No other person's
   giftee or gifter appears anywhere in the page text.
2. Names: every person name in the page is in the family list.
3. No invented memories: every memory card cites a memory id that exists and involves this person; card text shares
   key words with its source (simple overlap check).
4. Budget: every gift idea has a price <= budget.
Fail -> regenerate once with the failure reasons appended; fail twice -> status `blocked` with the reasons shown to
the organizer. Unit tests for check.ts with a fake family, including a page that leaks someone else's pair (must fail)
and a page with a made-up memory (must fail).

## Second input (demo moment)
"Add someone" re-draws pairs minimally (insert the new person into the cycle) and regenerates only the pages whose
giftee changed; organizer view shows which pages were rebuilt.

## Demo data
`scripts/seed.ts` creates a made-up family of 8 (no real people) with answers filled in, so the demo can show
pages instantly and one person answering live.

## Done when
- `npm test` passes (check.ts tests above).
- `npm run build` passes.
- Deployed to Vercel; on the preview: create family -> answer -> approve -> open a person page, signed out.

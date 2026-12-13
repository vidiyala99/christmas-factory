# Christmas Factory

Secret Santa for a family coming home for Christmas. The organizer types the names, everyone answers 3 questions on
their own link, and the factory builds one private page per person: their giftee, 3 gift ideas within their budget,
and "Remember when" cards made only from memories the family wrote. A deterministic checker (`lib/check.ts`) blocks
any page that leaks a pair, names a stranger, invents a memory, or breaks the budget. See `BRIEF.md`.

## Run

```
npm install
npm run seed     # made-up family of 8, prints organizer + person links
npm run dev      # http://localhost:3000
npm test         # vitest: checker, factory retry/block, pairing
npm run build
```

## Configuration (all optional)

| Env | Effect |
| --- | --- |
| `AI_GATEWAY_API_KEY` | Page text comes from the Vercel AI SDK through AI Gateway. On Vercel, OIDC is used instead. |
| `AI_MODEL` | Gateway model string, default `anthropic/claude-haiku-5.5`. |
| `FAMILY_SANTA_GENERATOR=template` | Force the offline template writer. |
| `BLOB_READ_WRITE_TOKEN` | Store state in Vercel Blob (`BLOB_ACCESS=public` if the store is public). Otherwise JSON files under `.data/`. |

With no gateway credentials, `lib/generate.ts` uses a deterministic template writer, so the app and the seed work
offline. Both writers go through the same checker. A failed page is regenerated once with the reasons; a second
failure marks the person `blocked` and the organizer sees why.

## Layout

- `app/` screens: `/` create, `/o/[orgToken]` organizer, `/p/[token]/answer` questions, `/p/[token]` page. Server actions in `app/actions.ts`.
- After approval, the organizer can copy one `/f/[familyId]` link for the group. Picking a name claims it on that browser. An organizer reset frees the name and invalidates the browser's saved claim; direct `/p/[token]` links still work independently, including links already opened.
- `lib/family.ts` names, tokens, derangement draw, minimal insert for a late arrival.
- `lib/store.ts` Blob or local JSON. `lib/generate.ts` AI + template writers. `lib/check.ts` checker. `lib/factory.ts` generate, check, retry, block.
- `scripts/seed.ts` demo family (fictional names). Juniper is left unanswered for the live demo; Marigold's page builds once Juniper answers.

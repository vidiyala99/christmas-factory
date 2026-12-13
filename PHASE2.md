# Phase 2: Factory Droids do the per-person work, tracked on Vercel Board

Goal for the video: "Factory did the per-person work (writer Droid, checker Droid, one skill). Vercel did the
coordination (Board), the model calls (AI Gateway) and the hosting (Preview)."

## Pieces
1. `.factory/skills/family-page/SKILL.md` : the rules every Droid follows: use only the input JSON; name exactly one
   giftee (the assigned one) and never any other pair; memory cards only from listed memory ids, cite the id;
   gift ideas priced within budget; warm, short, no invented facts.
2. `.factory/droids/page-writer.md` : custom Droid. Input: one person's input JSON (path). Output: page JSON at the
   given path, matching the schema `lib/generate.ts` already produces. Uses the family-page skill. Edits only that
   output file.
3. `.factory/droids/santa-checker.md` : read-only custom Droid. Input: the person input JSON + the page JSON + the
   `check.ts` result. Returns PASS or FAIL with one reason per problem (tone, secrecy, anything check.ts cannot see).
4. `scripts/factory-run.ts` (`npm run factory -- <familyId>`), runs on the laptop:
   - For each person with answers and no approved page: `vercel board post santa-<familyId> "Page for <name>"`
     (task), claim it, run `droid exec -m custom:vercel-ai-gateway-account/claude-sonnet-5-5 --auto low` with the
     page-writer Droid, run `check.ts`, then the santa-checker Droid.
   - PASS: save the page through `lib/store.ts`, reply on the thread "checked: PASS <summary>", complete the task.
   - FAIL: reply with the reasons, rerun the writer once with them; second FAIL: mark the person `blocked`
     with reasons (organizer view already shows blocked).
   - Print a table at the end: person, attempts, check.ts result, checker verdict, Board thread link.
   - Fake family only; never post real names to Board (Board channels are visible to the whole Vercel team).
5. Store: the factory run must write to the same store the deployed app reads (Vercel Blob with
   `BLOB_READ_WRITE_TOKEN` from `vercel env pull`), so pages built on the laptop appear on the live site.

## Demo beat (must show in the video)
One page fails on purpose (seed a memory that tempts the writer to mention another person's pair, or force a
leak in a `--demo-leak` mode): check.ts or santa-checker catches it, the Board thread shows FAIL then PASS on retry.

## Done when
- `npm run factory -- <seed family>` builds all 8 pages, prints the table, Board shows 8 completed threads.
- The demo-leak run shows one FAIL then PASS.
- Live preview shows the pages after organizer approval.

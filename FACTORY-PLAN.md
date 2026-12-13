# Christmas Factory: build plan for Factory sessions (submit by 17:45 PT, aim 17:35)

Everything a Droid needs is in this repo: BRIEF.md (the app, already built on main), STATIONS.md (stations, unwrap,
invite cards), PHASE2.md (Board + writer/checker Droids). Vercel builds every PR to a preview URL and main to production.

How to run each step: app.factory.ai -> New Session -> Cloud -> repo christmas-factory, branch main -> paste the prompt.
Steps 2, 3, 4, 5 can run at the same time once step 1 is merged.

1. Shared contract (first, alone):
   "Read STATIONS.md and BRIEF.md. Build only the 'Shared contract' section of STATIONS.md. Keep all tests passing,
   add tests for the station loop, open a PR 'stations: shared contract'."
2. Unwrap design (after you pick a direction from design/a.html, b.html, c.html):
   "Restyle the person page /p/[token] in the direction of design/<pick>.html, 1:1 in look, using the real data and
   components. Build the Unwrap reveal in STATIONS.md (AI SDK streamObject + useObject, only checked content,
   prefers-reduced-motion). Carry the palette and type to the home and organizer pages. Open a PR 'design: unwrap'."
3. Station shopping: "Build station 'shopping' from STATIONS.md in lib/stations/shopping/ only, plus its one registry
   line. Tests for its check (one pass, one fail). Open a PR 'station: shopping'."
4. Station baking: same prompt with 'baking'.
5. Station tree: same prompt with 'tree'.
6. Invite cards: "Build the Invite cards section of STATIONS.md (next/og, never shows a secret). PR 'invite cards'."
7. Phase 2 (if time by 16:00): "Build PHASE2.md. PR 'factory run: Board + writer/checker Droids'."

Before merging any PR: its tests pass, its Vercel preview opens and works signed out.
16:30 freeze, record the 3-minute video (story: everyone flies home; organizer types names; a person answers 3
questions; they unwrap their page; the checker catches a leaked secret; what Factory did vs what Vercel did).
17:35 submit on community.vercel.com/hackathons/sleigh-the-backlog with roster, live URL, steps, video, challenge
timestamps (Best use of Factory Primitives, Best use of Vercel Board if step 7 is in).

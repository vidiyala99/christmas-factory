# Workstream kickoff (paste the block below as the orchestrator's first message)

```text
Repo: vidiyala99/christmas-factory, branch main. Read FACTORY-PLAN.md, STATIONS.md, BRIEF.md first.
Deadline: all PRs merged by 16:15 PT; code freeze 16:30 PT. Step 1 (shared contract) is already merged.

Start one agent per task below, in parallel, each on its own branch from main, each opening one PR:
1. design: unwrap (FACTORY-PLAN step 2) using design/a.html ("Wrapping paper"). Also give the landing page (app/page.tsx)
   real festive flavour in the same style: a wrapped-gift hero, a 3-step "how it works" (one line per person ->
   the factory builds and checks each invite -> everyone unwraps theirs), and a sample one-liner.
2. station: shopping (step 3)   3. station: baking (step 4)   4. station: tree (step 5)
5. station: plans (step 6)      6. invite cards (step 7)
7. one family link: /f/<familyId> is ONE link for the whole family group chat that tailors itself to whoever opens it.
   First visit: a festive landing listing names; tap yours -> a signed httpOnly cookie claims that name on this device
   and you are sent to your own invite. Later visits to the same link go straight to your invite. A claimed name shows
   as taken to other devices (so nobody can open someone else's Secret Santa). Organizer view shows the family link and
   a "reset claim" button per person. Keep /p/<token> links working. Tests for claim / taken / reset. PR 'one family link'.

Rules: follow "Rules for every worker" in FACTORY-PLAN.md. Station agents touch only lib/stations/<id>/ plus one
appended registry line. Merge order: stations and invite cards first, then one family link, then design last
(rebase it on main). Before merging any PR: npm test and npx tsc --noEmit pass, and its Vercel preview works signed out
(create a family from one-liners on the preview, approve, open an invite). Merge with squash. Report each merge.
Ask me before changing lib/factory.ts, lib/types.ts or lib/lead.ts beyond appending optional fields.
```

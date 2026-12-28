# Editing HrankyKuty

Before making any project changes, run `node tools/approved.mjs begin` from the
repository root (Node 22.12+ and curl). This fetches every active approval directly
from Firestore, including historical houses. On failure stop and restore access.
Never treat an unavailable server as an empty collection. With a partial checkout,
fetch this file, tools/approved.mjs, docs/house-editor/{model,geometry}.js and
docs/map/{house-time,plan-bridge,approved-edits}.js from the same revision first.

Use the returned plans as the starting point for all affected houses, outbuildings
and neighbors. The current house number is the numeric document key plus one.
Historical IDs stay unchanged. Use the map's actual working models in render tests:

    import {loadApproved} from './tools/approved.mjs'
    import {readFileSync} from 'node:fs'
    const snapshot = JSON.parse(readFileSync('.approved-work/published.json','utf8'))
    const houseEdit = loadApproved(snapshot)
    const current = houseEdit(892)?.plan // house 893

Pass houseEdit to the buildVillage harness, use source=false and prepare the roof
profiles as on the map. Do not stub houseEdit to null when testing public output.
Only absent IDs use the generated base. Inspect the active plan's geometry and
openings before editing. Preserve unrelated details. An approved exact mesh
replaces the procedural building, so changes only to the generator can be invisible.
Put requested corrections for approved houses in docs/map/approved-edits.js as
small functions registered with edits.set(JSON.stringify([id, entry, published]),
apply), using the snapshot's string id, entry and published values. Edit only the
provided clone. Test both that revision and a different approval. Bump the import
versions in models.js, map.js and index.html. Never commit snapshots, user data
or credentials, or write directly to Firebase. Leave local drafts intact.

Immediately before publishing, run `node tools/approved.mjs check` against the
same snapshot. Any failure blocks publication. If approvals changed, review the
differences, begin again, rebase the work onto current plans and retest before
checking again. Do not refresh the baseline just to clear a failed check.

For historical reconstruction read [HISTORICAL_TIME.md](HISTORICAL_TIME.md). Baseline tag `pre-time-v1`. Work in `feature/historical-time` and publish only the static DEV build under `docs/dev/` on main.

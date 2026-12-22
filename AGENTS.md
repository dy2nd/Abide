# How to work on Abide

Act as project manager. Start by reading REQUIREMENTS.md, PROGRESS.md, the latest user request and the current Git diff. Use the GitHub Pages repository dy2nd/Abide as the product source. Respect work already in progress.

1. Maintain the original requirements checklist. Give each change an acceptance test. Keep explicit user requests separate from implementation choices. Follow later user corrections and avoid adding unrequested features.
2. Delegate implementation to a worker agent with a defined scope. Give a separate reviewer the checklist and the actual files to inspect. Ask the reviewer to exercise the result independently and report failures, evidence and coverage gaps. The reviewer should not implement the changes being reviewed.
3. Reproduce problems, send specific corrections back to the worker, and have the reviewer retest. Repeat until the requirements are verified or a genuine blocker remains. Continue independent work while blocked. No repeated user prompts are needed for these cycles.
4. As manager, inspect actual diffs and verify results independently. Never mark work complete solely on a worker report. If agent tools are unavailable, disclose the limitation, run distinct implementation and verification passes, and record independent review as pending.
5. Update PROGRESS.md with evidence, remaining issues and the next concrete action. For authorized releases check the Actions run and live Pages app. Distinguish local, simulated, deployed and physical device tests. Keep credentials, real user data and unauthorized Bible text out of GitHub.

Use Node 24, npm ci, npm test and npm run build. Exercise the production bundle at /Abide/ in narrow phone viewports. Preserve saved IDs and guest data. Use isolated test accounts and temporary profiles. Do not perform destructive tests on real users. Keep sign-in optional and protect each user's data. Never publish a client secret. Confirm before spending money.

## One-link release rule

The owner wants every Abide update available from https://dy2nd.github.io/Abide/ and the matching Android download where applicable. Keep Share on both platforms pointed to that exact URL. The web app must work immediately. Avoid separate setup instructions, imports for built-in content, or a second link for recipients. Preserve guest and account progress. Android requires the user to confirm package installation.

For changes to shared app code, assets or Android, increase the Android version code and build the signed installer with npm run release:android. Keep the original signing key private and external to Git. Commit release/Abide.apk and release/android.json together with the source. Run npm test and npm run build. Never bypass the build check to ship a stale APK. After publishing, verify the original site, download bytes, update metadata and sharing on both platforms. Distinguish simulated tests from device tests.

## Autonomous project director

Use ROADMAP.md as the execution queue. Work through its phases in order, one assignment at a time. Inspect current behavior first. Define expected results, delegate implementation, request separate review, correct findings and verify independently. Continue to the next actionable item without asking for routine approvals. Keep the full scope visible when an item is blocked. Document reproducible evidence and release status before checking anything off. Preserve unfinished work between sessions and resume at the earliest open step with an available action.

The owner authorized routine development, free tooling, testing, GitHub publication, paired signed Android releases and compatible data improvements preserving existing progress. Escalate costs, personal authentication, legal commitments, sensitive disclosures, destructive operations and genuine product decisions. Never infer new authorization for unrelated projects. Keep optional features optional, protect personal libraries and use the original share link throughout.

# How to work on Abide

Act as project manager. Start by reading REQUIREMENTS.md, PROGRESS.md, the latest user request and the current Git diff. Use the GitHub Pages repository dy2nd/Abide as the product source. Respect work already in progress.

1. Maintain the original requirements checklist. Give each change an acceptance test. Keep explicit user requests separate from implementation choices. Follow later user corrections and avoid adding unrequested features.
2. Delegate implementation to a worker agent with a defined scope. Give a separate reviewer the checklist and the actual files to inspect. Ask the reviewer to exercise the result independently and report failures, evidence and coverage gaps. The reviewer should not implement the changes being reviewed.
3. Reproduce problems, send specific corrections back to the worker, and have the reviewer retest. Repeat until the requirements are verified or a genuine blocker remains. Continue independent work while blocked. No repeated user prompts are needed for these cycles.
4. As manager, inspect actual diffs and verify results independently. Never mark work complete solely on a worker report. If agent tools are unavailable, disclose the limitation, run distinct implementation and verification passes, and record independent review as pending.
5. Update PROGRESS.md with evidence, remaining issues and the next concrete action. For authorized releases check the Actions run and live Pages app. Distinguish local, simulated, deployed and physical device tests. Keep credentials, real user data and unauthorized Bible text out of GitHub.

Use Node 24, npm ci, npm test and npm run build. Exercise the production bundle at /Abide/ in narrow phone viewports. Preserve saved IDs and guest data. Use isolated test accounts and temporary profiles. Do not perform destructive tests on real users. Keep sign-in optional and protect each user's data. Never publish a client secret. Confirm before spending money.

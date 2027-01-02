# Abide for GitHub Pages

Phone-first Bible memory cards. Open the site in a phone browser to practice, share, or save it to your home screen. The browser requires your confirmation to install.

## First visits

Pip jumps into the vineyard, lands and waves twice before the welcome appears. Tap the scene during the greeting to show the welcome immediately. Pip explains the vine and branches in John 15. Tap “Let’s get growing!” to start practicing. Review, My verses, Village, Discover, the daily checklist and Upgrades each have their own first-visit message. When you memorize your first verse, Pip celebrates it, shows the fruit you earned and explains tomorrow’s review.

[Replay Pip’s entrance](https://dy2nd.github.io/Abide/?replay=pip) opens the welcome once without clearing progress or resetting other tips.

Tap a tip to continue, or choose Skip all tips. Settings → Replay Pip’s tips restarts the welcome and the first-visit tips. Each guest and account has its own tip history on this device. The revised tips appear once for returning players unless they skipped all tips. Reduced motion keeps Pip still.

## Daily checklist

Practice and Review show what’s left today. In **Daily quests**, tap a recommended verse to open its context for free. The same **Verse context** link on a recommendation in Practice also counts. Each passage counts once per local day. The **Olive mill** shows all three daily recommendations. They’re free to add anywhere today. Other new Discover passages cost 2 fruit. Re-adding a passage you previously owned is free.

- **Easy** earns 5 fruit for reading one context and answering one card correctly without hints.
- **Medium** earns 15 more for two contexts, one newly memorized verse and one correct review.
- **Hard** earns 25 more for all three contexts, two newly memorized verses and two correct reviews.

Progress counts across all three levels. Rewards arrive automatically and quests reset at local midnight.

If there’s nothing to review, one correct Practice answer without hints counts as the extra round. It can’t also count as memorization. Returning a previously learned verse to Review after a setback doesn’t count as a new verse. When there’s nothing new in Practice, tap the memorization task to choose a verse in Discover.

## Publishing

Push this directory to the main branch of a GitHub repository. Under Settings → Pages select GitHub Actions. Re-run the Pages workflow if necessary. Each push to main builds and publishes the site. The Actions deployment summary shows the address to share.

Run npm ci with Node 24, then npm run dev for development or npm run build for static output in pages/. Test the production build over HTTPS or localhost.

The app includes the complete recommendation catalog. No personal progress or private credentials are bundled. Anonymous progress is stored only on this device in this browser. Use Settings → Move progress for a backup or transfer. A home screen installation can have separate storage on some phones. The app checks for updates on online launches. No account server is required.

## Daily recommendations

Practice shows three unsaved passages. Two favor topics and books from your saved cards, with extra weight for bookmarks. The third explores a less familiar topic. New users get a mix of books and topics. With enough choices, a passage stays out of rotation for 30 days.

Recommendations work offline. The app remembers recent suggestions locally for each profile. This history does not sync between devices or travel with a progress backup. Clearing browser storage starts the rotation over.

## Built-in NIV catalog

Open Add verse to browse 1,011 full passages, including every upgrade verse and the introductions. Search by wording, reference or topic, then tap plus to add a Practice card. The catalog ships with the app and remains available after a reset. Previous imports are ignored. Saved cards keep their own wording and progress.

The Holy Bible, New International Version® NIV® Copyright © 1973, 1978, 1984, 2011 by Biblica, Inc. All rights reserved worldwide. The software license excludes Scripture text. NIV redistribution licensing remains unresolved.

## Continue with Google

Guest mode works without configuration. The sign-in button appears when the Supabase Auth settings endpoint reports Google enabled. The browser uses the Supabase PKCE flow and returns to the same app path. Account sync needs a network connection.

1. [Create a Google Cloud project](https://console.cloud.google.com/projectcreate) for Abide. In [Google Auth Platform](https://console.cloud.google.com/auth/overview), configure branding, support and contact emails. Select External for the audience. While testing, add your Google address under Audience → Test users.
2. Use only the identity scopes openid, email and profile. [Create a Web application OAuth client](https://console.cloud.google.com/auth/clients/create). Set the authorized JavaScript origin to `https://dy2nd.github.io` and the authorized redirect URI to `https://mkraxwlphyhlyvalxvgl.supabase.co/auth/v1/callback`.
3. In [Supabase URL Configuration](https://supabase.com/dashboard/project/mkraxwlphyhlyvalxvgl/auth/url-configuration) set the Site URL to `https://dy2nd.github.io/Abide/`. Add both `https://dy2nd.github.io/Abide/` and `app.abide.vineyard://login/callback` to Redirect URLs. Preserve the capital A and trailing slash on the web URL. The Android callback belongs in Supabase. Google redirects only to the Supabase HTTPS callback.
4. Open [Supabase providers](https://supabase.com/dashboard/project/mkraxwlphyhlyvalxvgl/auth/providers), select Google, enter the client ID and secret, and enable Google. Never put the secret in GitHub, client code or chat. The public Supabase URL and publishable key are in .env.pages.
5. Reload Abide and test sign-in, guest import, a second device and sign-out. In Google Auth Platform → Audience, publish to Production for people outside the test list. Complete any verification Google requires. No email sender is required for Google OAuth.

The Supabase schema is already deployed for Abide. On a fresh project apply the SQL in supabase/migrations in order. Run npm test to exercise the policies locally using a temporary PostgreSQL database. Keep other projects on the same GitHub Pages origin trusted because they share browser storage.

Guest data is copied only on confirmation. Abide removes the guest copy after a successful save unless that copy has changed. Overlapping saves return a conflict. Back up unsynced changes before refreshing. Settings offers sign-out and permanent account deletion.

## One link for Abide

Share https://dy2nd.github.io/Abide/ on every platform. Visitors can practice immediately. Android visitors can tap Get Android app for the home-screen widget. Android handles installation approval. Beginning with 2.1, the Android app checks for a newer release on launch and offers Update Abide when available. Earlier installs need to visit the original link once to upgrade. From 3.49, open Settings → Check for updates to retry at any time. On Android, tap Update Abide, open the downloaded APK and confirm Update without uninstalling. On the web, tap Refresh Abide when a new release is ready.

For a release affecting the app, increment the Android version code, follow android/README.md to set up signing, and run `npm run release:android` before `npm test` and `npm run build`. Include both files under release/ in the commit. The Pages build checks the source fingerprint and package checksum, then publishes the signed download at Abide.apk and its code at android-version.txt. Neither file enters the offline cache.

## Learning and backup in 3.10

Tap **Remove** below a Practice or Review card or beside the verse in My verses. Cancel keeps your place. Confirming clears that card and its practice progress. Your fruit, village, streak and previous mastery rewards stay intact. You can add a catalog verse back free. Save a copy of personal verse text before removing it. Removing an unfinished starter lets you choose your own passages immediately.

Practice rotates through three learning passages at a time. Completing or removing one opens a spot for another. Recommendations appear below the practice card. Use the arrows or choose **Practice** beside a passage in **My verses** to bring it into rotation. Pip still asks before adding a sixth passage. Up to two due reviews join each round, even with a long queue.

Tap **Later** to set reviews aside for this session today. A mixed review has the same schedule, checklist credit and fruit as one in Review. Almost or a miss moves it into active Practice.

Tap **Understand this verse**, read the context and tap **Got it** at the bottom. This puts the verse back in the queue. Reading alone earns no credit. With ten fresh cards you read the first three before the first returns. With only one active card and no due reviews, it returns immediately. You can also select a specific card at any time.

After reading, recall the missing verse number or range with the full passage in view. Almost or Not yet repeats this step on a later turn. Then on separate turns, fill the gaps, identify the book, chapter and verse from the words, then recite the words from the reference. Flip to check yourself. Underlines show the missing words. **I already know this** skips the gaps and starts with recitation, followed by identifying the reference.

Turn on **Settings → Typing mode** to type missing words, full verses and references. Space moves to the next blank. Your answer shows each entry in the full verse. Red underlines mark differences on both copies, and ___ marks a missing word. Check your answer, then rate yourself with **Got it**, **Almost** or **Not yet**. Capitalization, punctuation and minor typos are flexible. Chapter and verse numbers must match. The setting is saved separately per profile on this device. Typed answers are discarded when you move on.

**Almost** or a correct answer after a hint repeats the challenge later. **Not yet** brings back clues. Miss a gap exercise and the next attempt shows more of the verse. A correct answer there returns you to the regular gaps before you identify the reference and recite the verse. When possible, these retries come after two other cards. Your place and the next challenge are saved with each verse. Shuffle starts a new rotation and keeps the challenges.

Initial mastery still earns 10 fruit per newly learned verse number plus 5 every fifth. Practice days and existing landmarks are preserved.

Review always presents the reference. Return after 1, 3, 7, 14, 30, 60 and then every 90 calendar days. Due successes award 2, 2, 3, 3, 4, 5 and 5 fruit per passage respectively. In Review, Almost returns the card to Practice for one recitation from the reference. This also applies to early reviews and assisted successes. A correct answer without hints puts it back in Review for the following day and restarts the intervals. An early correct answer without hints leaves the date alone. Not yet in Review or on the retry returns to phrase practice. Older Review cards without a schedule are due immediately. A practice reminder can be dismissed with Later.

Update older installed apps before continuing on another device. Version 3.10 reads older saves. Older clients may lose the order of upcoming turns or repeat a test when saving.

Discover supports partial references, common book abbreviations and remembered words. Read the [source notes](docs/Study-sources.md) for the study aids. A link preview uses a sample landscape and never includes user progress.

Settings → Move progress lets you copy a private backup. On a fresh install, Restore progress uses the cards in your backup without adding the introductory verses. Merge adds missing cards and combines earned rewards while keeping the current library’s settings and scores on duplicates. Replace restores the backup’s library and settings. Keep the code private. Existing signed-in sessions can queue changes during temporary connectivity loss. A fresh launch needs connectivity to verify identity. Keep a separate backup if you see a storage warning or conflict. If another device saved a newer revision, copy the local changes before reloading. Merge missing cards and check scores on duplicates. Clearing site data can erase unsynced changes.

For release checks run npm test and npm run build. With Playwright for Python and Chromium installed, run python tests/mobile.py. It opens disposable mobile profiles with a simulated Android bridge, blocks external services and exercises the built app under /Abide/. See [release constraints](docs/Release-notes.md).

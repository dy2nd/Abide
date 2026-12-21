# Abide for GitHub Pages

Phone-first Bible memory cards. Open the site in a phone browser to practice, share, or save it to your home screen. The browser requires your confirmation to install.

## Publishing

Push this directory to the main branch of a GitHub repository. Under Settings → Pages select GitHub Actions. Re-run the Pages workflow if necessary. Each push to main builds and publishes the site. The Actions deployment summary shows the address to share.

Run npm ci with Node 24, then npm run dev for development or npm run build for static output in pages/. Test the production build over HTTPS or localhost.

The catalog includes references and topics. Readers can follow an NIV link and paste the text for their own practice. No Bible text, credentials or user records are distributed here. Anonymous progress is stored only on this device in this browser. Use Settings → Move progress for a backup or transfer. A home screen installation can have separate storage on some phones. The app checks for updates on online launches. No account server is required.

## Optional email sign-in

Guest mode works without configuration. Until mail delivery is ready, open the site with ?accounts=preview to test the sign-in controls. A signed-in browser keeps its session at the normal URL. Production account sync requires an online connection.

1. Use a dedicated Supabase project. Apply the SQL in supabase/migrations in order. Run npm test to exercise the policies locally with two users in a temporary PostgreSQL engine.
2. Enable the email provider and allow new signups. Set the Site URL to the app address including the repository path. Use the [Abide email template](supabase/templates/email-code.html) with the one-time code placeholder `{{ .Token }}` for Magic Link and any signup confirmation template. The app expects a numeric code, not a redirect. Configure an authorized SMTP sender before inviting anyone outside the project team. Supabase's default sender limits recipients and delivery rates.
3. The public URL and publishable key are in .env.pages. Set VITE_EMAIL_READY=true there only once public email delivery has been tested. Only use the public project URL and the sb_publishable_ key. Never use secret or service role credentials in the browser. Trigger a Pages build.
4. Test real delivery, expiration, cross-device sync, sign-out and deletion with dedicated test accounts before rollout. Use a dedicated hosting origin for production because other applications on the same origin can access browser storage.

Signed-in users save personal verses, ratings, bookmarks, practice dates and preferences in their account. Supabase Auth manages email addresses. Guest data is copied only on confirmation. The local guest copy is removed once the write succeeds unless the guest copy has changed. Overlapping saves return a conflict instead of replacing newer data. Copy unsynced changes before refreshing. Settings offers sign-out and permanent account deletion.

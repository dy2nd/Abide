# Abide for GitHub Pages

Phone-first Bible memory cards. Open the site in a phone browser to practice, share, or save it to your home screen. The browser requires your confirmation to install.

## Publishing

Push this directory to the main branch of a GitHub repository. Under Settings → Pages select GitHub Actions. Re-run the Pages workflow if necessary. Each push to main builds and publishes the site. The Actions deployment summary shows the address to share.

Run npm ci with Node 24, then npm run dev for development or npm run build for static output in pages/. Test the production build over HTTPS or localhost.

The catalog includes references and topics. Readers can follow an NIV link and paste the text for their own practice. No Bible text, credentials or user records are distributed here. Anonymous progress is stored only on this device in this browser. Use Settings → Move progress for a backup or transfer. A home screen installation can have separate storage on some phones. The app checks for updates on online launches. No account server is required.

## Personal NIV previews

Open Add verse → Load NIV previews → Choose NIV file. Use a UTF-8 JSON file up to 2 MB containing an object like `{"translation":"NIV","verses":{"John 3:16":"<your authorized NIV text>"}}`. Use catalog references, with one string per passage, including ranges. Translation is a declaration. The app cannot authenticate the wording. Never commit a personal file.

Choose a file or use Paste NIV JSON. If every reference is new, Abide adds those previews to the current set for this browser, app path and profile. If any reference overlaps, the incoming file replaces the preview set. Use a complete file for updates. It does not add Practice cards. Search includes loaded text. With a partial file, switch off Previews only to see the remaining references and NIV links. The plus button on a loaded passage saves a copy as a regular card. Those cards follow normal sync and backup rules. Removing previews leaves saved cards intact. The source file is separate from backups. Load it again on a different device or browser.

## Continue with Google

Guest mode works without configuration. The sign-in button appears when the Supabase Auth settings endpoint reports Google enabled. The browser uses the Supabase PKCE flow and returns to the same app path. Account sync needs a network connection.

1. [Create a Google Cloud project](https://console.cloud.google.com/projectcreate) for Abide. In [Google Auth Platform](https://console.cloud.google.com/auth/overview), configure branding, support and contact emails. Select External for the audience. While testing, add your Google address under Audience → Test users.
2. Use only the identity scopes openid, email and profile. [Create a Web application OAuth client](https://console.cloud.google.com/auth/clients/create). Set the authorized JavaScript origin to `https://dy2nd.github.io` and the authorized redirect URI to `https://mkraxwlphyhlyvalxvgl.supabase.co/auth/v1/callback`.
3. In [Supabase URL Configuration](https://supabase.com/dashboard/project/mkraxwlphyhlyvalxvgl/auth/url-configuration) set the Site URL and add the exact redirect URL `https://dy2nd.github.io/Abide/`. Preserve the capital A and trailing slash.
4. Open [Supabase providers](https://supabase.com/dashboard/project/mkraxwlphyhlyvalxvgl/auth/providers), select Google, enter the client ID and secret, and enable Google. Never put the secret in GitHub, client code or chat. The public Supabase URL and publishable key are in .env.pages.
5. Reload Abide and test sign-in, guest import, a second device and sign-out. In Google Auth Platform → Audience, publish to Production for people outside the test list. Complete any verification Google requires. No email sender is required for Google OAuth.

The Supabase schema is already deployed for Abide. On a fresh project apply the SQL in supabase/migrations in order. Run npm test to exercise the policies locally using a temporary PostgreSQL database. Keep other projects on the same GitHub Pages origin trusted because they share browser storage.

Guest data is copied only on confirmation. Abide removes the guest copy after a successful save unless that copy has changed. Overlapping saves return a conflict. Back up unsynced changes before refreshing. Settings offers sign-out and permanent account deletion.

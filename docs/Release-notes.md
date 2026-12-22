# Distribution and external checks

## Scripture permissions

[Biblica’s permissions page](https://www.biblica.com/permissions/) says its general quotation allowance requires 500 verses or fewer across the whole platform, no complete book, less than 25% of the text and appropriate attribution. Abide has 1,001 verse numbers on 1,000 cards. Written permission is needed. Biblica also restricts uncontrolled downloads. An online display license alone would not cover a public text file, offline service worker or APK. The existing catalog has not been cleared for redistribution. No new Scripture text was added in this update.

Describe the English NIV edition, verse count, attribution, intended countries, free use, public repository, web cache, APK, personal cards and progress transfers in a request to Biblica. Ask for permitted formats and storage limits in writing. [YouVersion Platform](https://developers.youversion.com/) lists licensed NIV API access. It requires registration and terms review. Do not assume it permits bundling or caching. No legal agreement was accepted, account registered or request sent.

## Sign-in

The project's public Auth settings reported Google disabled during this audit. Follow the [Supabase Google guide](https://supabase.com/docs/guides/auth/social-login/auth-google) and project README to configure the provider and allowed redirects. Credentials belong in provider settings. Retest with two isolated identities and one signed-in Android phone before claiming live account and widget verification.

## Notifications, widgets and hosting

The free APK linked from GitHub Pages already distributes the native widget without store fees. Android requires explicit installation and launcher confirmation. A browser shortcut cannot supply a native widget. This environment has no Android emulator or /dev/kvm. Device acceptance still includes an in-place upgrade, widget placement, resizing, launching, delayed sync, sign-out, permission denial, suppression after practice, reboot and delivery.

[Web Push](https://developer.mozilla.org/en-US/docs/Web/API/Push_API) needs opt-in subscriptions, service worker handling and a sender. A scheduled backend function could send due reminders within free usage quotas. That requires private signing keys, protected subscription storage, deletion on opt-out, local time handling and a way to suppress alerts after practice. GitHub Pages alone cannot reliably wake a closed browser. The current reminder runs on Android only. No subscriptions or external messaging were enabled.

# Abide for Android

The optional Android app includes the practice experience and a resizable home-screen village widget. Android 8 or later and an up-to-date Android System WebView are required. Guest practice remains local. Optional Google sign-in and cross-device updates need an internet connection.

## First use

1. Install the signed APK over the previous version without uninstalling. Open Abide and choose Sign in with Google in Settings. Google opens in your system browser and returns to the app. Sign into the web app using that same account.
2. If prompted, import guest progress only if it belongs to you. Let Settings show Synced before switching devices. You can also stay in guest mode and use Settings → Move progress for a manual backup.
3. Open Village → Add home screen widget and confirm the launcher prompt. Alternatively long press the home screen and find Abide under Widgets.
4. Tap the widget to open Village. Local artwork refreshes when the learned verse count or practice day count changes. Signed-in clients check for newer revisions on return and approximately once a minute while visible and idle. Android schedules connected widget checks at 15-minute intervals. Battery restrictions, network availability and force-stopping the app can delay or prevent these checks.

Chrome and Android have separate guest storage. The widget follows the Android profile. Signing out removes the synced widget snapshot and returns to the local guest profile. A signed-in cold start needs network access. Wait for uploads before closing the app. If another device changed your library first, back up unsaved edits before reloading. Recommendation history is local. See the main README for Google and Supabase dashboard setup.

## Build

Use Node 24 with npm ci, JDK 21, zip and the Android SDK with platform 35 and build tools 35.0.0. Set ANDROID_HOME. Set ABIDE_STORE to a private single-key signing keystore and ABIDE_PASS_FILE to the path of its password file. Run `npm run release:android` from the repository. The build generates and verifies `android/build/Abide.apk`. Increase versionCode for each new release. The app packages the NIV text. Redistribution licensing remains unresolved.

## Device acceptance test

Install on a clean test device and check launcher pinning and manual addition. Check cold and warm taps, resize, then rotate and reboot. Verify one new tree after the first practice day, no extra tree after a second rating that day and a new property after mastery. Confirm that importing a test backup refreshes both layouts offline. Install a signed update over an existing copy and confirm progress survives.

## 2.3 changes

Settings → Daily reminder schedules one local, inexact notification at your chosen phone time. Confirm notification access when asked. Turn off cancels it. Practice recorded on this phone, including received sync updates, suppresses the alert for that day. The preference belongs to the installation. No account, paid service, exact alarm permission or network is needed. A phone that has not received practice from another device can still notify. Reboot and time changes reschedule the alarm. Android may delay or prevent delivery.

The foreground app retries failed network saves and protects pending changes through reload where local storage is available. Background widget checks skip profiles with pending edits and reuse unchanged snapshots from the current release. Real launcher and notification checks still require Android hardware.

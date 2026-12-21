# Abide for Android

The optional Android app includes the practice experience and a resizable home-screen village widget. Android 8 or later and an up-to-date Android System WebView are required. No store subscription or network permission is required.

## First use

1. Install the signed APK and open Abide. If you have progress in Chrome, open Settings → Move progress → Copy progress in the old app. Keep that copy private.
2. Open Settings → Move progress in the installed Android app, paste and review the import before confirming. Import replaces the destination cards. Compare your village totals before removing any old copy.
3. Open Village → Add home screen widget and confirm the launcher prompt. Alternatively long press the home screen and find Abide under Widgets.
4. Practice in the installed Android app. The artwork refreshes when your learned verse count or practice day count changes. Tap the widget to open Village. Resize it for square or wide art.

Android WebView and Chrome have separate storage. Browser practice does not update the widget. This build runs locally without Google sign-in or automatic web updates. Export progress before clearing data or uninstalling. For upgrades, install a higher version signed with the same key over the existing app. Keep the signing key and password backed up privately outside Git.

## Build

Use Node 24 with npm ci, JDK 21, zip and the Android SDK with platform 35 and build tools 35.0.0. Set ANDROID_HOME. Set ABIDE_STORE to a private single-key signing keystore and ABIDE_PASS_FILE to the path of its password file. Run `./android/build.sh` from the repository. The build generates and verifies `android/build/Abide.apk`. Increase versionCode for each new release. The app packages the NIV text. Redistribution licensing remains unresolved.

## Device acceptance test

Install on a clean test device and check launcher pinning and manual addition. Check cold and warm taps, resize, then rotate and reboot. Verify one new tree after the first practice day, no extra tree after a second rating that day and a new property after mastery. Confirm that importing a test backup refreshes both layouts offline. Install a signed update over an existing copy and confirm progress survives.

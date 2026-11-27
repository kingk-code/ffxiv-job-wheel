# FFXIV Job Wheel

A spinning wheel that picks a random FFXIV job. Filter by Tank, Healer, All DPS, or each DPS type, rearrange the slices in any order, leave out specific jobs, and pick the sound that plays when a job is chosen.

## Run it

- **Windows:** `dist/FFXIV-Job-Wheel-1.4.0-portable.exe` runs with no install. `...-setup.exe` installs it with a Start menu shortcut.
- **macOS:** open `dist/FFXIV-Job-Wheel-1.4.0-mac.dmg` and drag the app to Applications. It is unsigned, so the first time, right-click the app and choose **Open**.
- **Android:** copy `dist/FFXIV-Job-Wheel-1.4.0-android.apk` to the phone and open it. Android will ask you to allow installs from that app (your browser or file manager) the first time.
- **Any browser:** open `src/index.html`.

Windows SmartScreen may warn about an unknown publisher. Click **More info → Run anyway**.

## Develop

```
npm install
npm start          # run in a window
npm run dist:win   # build the Windows .exe files
npm run dist:mac   # build the macOS .dmg/.zip (must be run on a Mac)
npm run dist:android  # build the Android .apk
```

The job list is in `src/jobs.js`. The display font is Marcellus SC (SIL Open Font License), bundled in `src/fonts/`. The job icons in `src/icons/` come from the FFXIV Glow Job Icons set. Physical ranged glows are hue-shifted toward orange and magical ranged toward purple.

### Android

The Android app is a [Capacitor](https://capacitorjs.com) wrapper around the same `src/` files; the native project is in `android/`. The version number comes from `package.json`.

Building needs Android Studio (open it once so it downloads the Android SDK) and JDK 21 (`brew install openjdk@21`). Android Studio's bundled JDK is too new for Capacitor's Gradle version and fails with "Unsupported class file major version".

The APK is signed with a release key that is **not** in git. `android/keystore.properties` points at it:

```
storeFile=ffxiv-job-wheel-release.jks
storePassword=...
keyAlias=ffxiv-job-wheel
keyPassword=...
```

Back up the `.jks` file and its password. Android only installs an update over an existing install if both are signed with the same key, so losing it means uninstalling and reinstalling (which clears saved settings and history).

`npm run android:open` opens the project in Android Studio for running on an emulator or a USB-connected phone.

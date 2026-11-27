// Builds a signed release APK into dist/, next to the desktop builds.
//
//   npm run dist:android
//
// Needs Android Studio installed (for its bundled JDK and the Android SDK) and
// android/keystore.properties pointing at the release keystore.
const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.join(__dirname, '..');
const androidDir = path.join(root, 'android');
const { version } = require('../package.json');
const isWin = process.platform === 'win32';

function fail(msg) {
  console.error(`\n${msg}\n`);
  process.exit(1);
}

const env = { ...process.env };

// Capacitor's Gradle needs JDK 21 (newer JDKs fail with "Unsupported class file
// major version"). Prefer a JDK 21 install, then Android Studio's bundled JDK,
// unless JAVA_HOME is already set.
if (!env.JAVA_HOME) {
  const candidates = {
    darwin: [
      '/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home',
      '/usr/local/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home',
      ...(() => {
        try { return [execSync('/usr/libexec/java_home -v 21', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()]; }
        catch { return []; }
      })(),
      '/Applications/Android Studio.app/Contents/jbr/Contents/Home',
    ],
    win32: [
      'C:\\Program Files\\Android\\Android Studio\\jbr',
      path.join(os.homedir(), 'AppData\\Local\\Programs\\Android Studio\\jbr'),
    ],
    linux: ['/opt/android-studio/jbr', path.join(os.homedir(), 'android-studio/jbr')],
  }[process.platform] || [];
  const jbr = candidates.find((p) => fs.existsSync(p));
  if (!jbr) fail('No JDK found. Install Android Studio, or set JAVA_HOME.');
  env.JAVA_HOME = jbr;
}

// Tell Gradle where the Android SDK is, if it doesn't already know.
const localProps = path.join(androidDir, 'local.properties');
if (!fs.existsSync(localProps) && !env.ANDROID_HOME && !env.ANDROID_SDK_ROOT) {
  const sdk = {
    darwin: path.join(os.homedir(), 'Library/Android/sdk'),
    win32: path.join(os.homedir(), 'AppData\\Local\\Android\\Sdk'),
    linux: path.join(os.homedir(), 'Android/Sdk'),
  }[process.platform];
  if (!sdk || !fs.existsSync(sdk)) {
    fail('No Android SDK found. Open Android Studio once so it can download the SDK, or set ANDROID_HOME.');
  }
  fs.writeFileSync(localProps, `sdk.dir=${sdk.replace(/\\/g, '\\\\')}\n`);
}

if (!fs.existsSync(path.join(androidDir, 'keystore.properties'))) {
  fail('android/keystore.properties is missing, so the APK cannot be signed. See README.md (Android).');
}

const run = (cmd, cwd = root) => execSync(cmd, { cwd, env, stdio: 'inherit' });

run('npx cap sync android');
run(`${isWin ? 'gradlew.bat' : './gradlew'} assembleRelease`, androidDir);

const built = path.join(androidDir, 'app/build/outputs/apk/release/app-release.apk');
if (!fs.existsSync(built)) fail(`Expected APK not found at ${built}`);

const outDir = path.join(root, 'dist');
fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, `FFXIV-Job-Wheel-${version}-android.apk`);
fs.copyFileSync(built, out);
console.log(`\nBuilt ${path.relative(root, out)}`);

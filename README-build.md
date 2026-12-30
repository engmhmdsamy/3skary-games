# 3SKARY GAMES — build notes

## Build the APK
    cd /workspace/3skary-games && bash build.sh
Output: dist/3skary-games-1.0.apk (signed).

Toolchain (already set up, /tmp is scratch — re-install if the box is rebuilt):
- JDK 17:  /workspace/jdk17            (Temurin, from api.adoptium.net)
- SDK:     /tmp/android-sdk            (build-tools 34.0.0 + platforms/android-34)
  - build-tools: https://dl.google.com/android/repository/build-tools_r34-linux.zip
  - platform:    https://dl.google.com/android/repository/platform-34-ext7_r03.zip
No Gradle: aapt2 -> javac -> d8 -> zip classes.dex -> zipalign -> apksigner.

## Versioning (updates must install over the old build)
Bump both in android/AndroidManifest.xml:
    android:versionCode="2" android:versionName="1.1"
or run: VERSION_CODE=2 VERSION_NAME=1.1 APK_NAME=3skary-games-1.1.apk bash build.sh
Keystore: keystore/3skary-games.jks, alias skarygames, password in keystore/keystore-password.txt.
NEVER regenerate it — a new key means the update will not install over the old app.

## App structure
- android/java/com/skary/games/MainActivity.java — WebView shell, back button, SharedPreferences bridge (AndroidStore).
- android/assets/www/ — the whole app (offline, no INTERNET permission).
  - index.html, app.css
  - core.js — framework: registry, home/search/filters, canvas+loop+swipe helpers, sound, storage, back handling
  - games/board.js, puzzle.js, arcade.js, word.js, brain.js — the games

## Adding a game
    A.register({
      id: 'mygame', name: 'اسم اللعبة', em: '🎲', tag: 'فردية',
      cats: ['solo','brain'],   // solo | brain | words | friends | arcade
      desc: 'وصف قصير', keywords: 'english keywords',
      start(host) { /* build UI into host.root; return {destroy(){}} */ }
    });
It appears in the home grid, search and category chips automatically.
host gives: root, setStatus(html), toast, on(target,evt,fn) (auto-cleanup), canvas(w,h) with fit+pos,
loop(fn), stopLoop, keys(map), swipe(node,cb), sound, store.get/set, getBest/setBest, restart, exit.

## Test before shipping
    cd /tmp/test && npm i puppeteer-core@23   # if missing
    node run2.js     # opens all games in Chrome at 390x844, screenshots to /tmp/shots2, prints JS errors
Read the screenshots (tools read) — layout bugs show up there.

## Current inventory: 102 games (v1.6, versionCode 7)
Files in assets/www/games/: board, puzzle, arcade, word, brain, cards, friends2, words2, solo2,
solitaire, uno, quiz3, puzzle3, extra3, quiz4, puzzle4, arcade4, arcade5, quiz5, drill, board5,
puzzle5, quiz6, action6, extra7  (25 files, one App.register per game)

Next batch ideas: concan/baloot full, backgammon, billiards, kakuro, more two-player, kids games.
Target from Mohamed: ~300 games. Deliver each batch as its own APK (bump versionCode +1).

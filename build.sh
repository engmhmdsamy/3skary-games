#!/bin/bash
set -e
# بناء APK لتطبيق 3SKARY GAMES من غير Gradle — aapt2 + javac + d8 + apksigner
ROOT=/workspace/3skary-games
SDK=/tmp/android-sdk
BT=$SDK/build-tools/34.0.0
PLATFORM=$SDK/platforms/android-34/android.jar
JAVA_HOME=/workspace/jdk17
export JAVA_HOME
PATH=$JAVA_HOME/bin:$PATH
OUT=$ROOT/dist
BUILD=/tmp/apkbuild
VERSION_CODE=${VERSION_CODE:-1}
VERSION_NAME=${VERSION_NAME:-1.0}
APK_NAME=${APK_NAME:-3skary-games-$VERSION_NAME.apk}

rm -rf $BUILD
mkdir -p $BUILD/classes $BUILD/gen $OUT

# 1) الأصول (اللعبة كلها)
rm -rf $ROOT/android/assets
mkdir -p $ROOT/android/assets
cp -r $ROOT/assets/www $ROOT/android/assets/www

# 2) ترجمة الموارد
$BT/aapt2 compile --dir $ROOT/android/res -o $BUILD/res.zip

# 3) ربط الموارد + المانيفست + الأصول
$BT/aapt2 link -o $BUILD/base.apk \
  -I $PLATFORM \
  --manifest $ROOT/android/AndroidManifest.xml \
  $BUILD/res.zip \
  --java $BUILD/gen \
  -A $ROOT/android/assets \
  --min-sdk-version 21 --target-sdk-version 34 \
  --version-code $VERSION_CODE --version-name $VERSION_NAME \
  --no-version-vectors

# 4) جافا
$JAVA_HOME/bin/javac -source 17 -target 17 -encoding UTF-8 \
  -classpath $PLATFORM -d $BUILD/classes \
  $BUILD/gen/com/skary/games/R.java \
  $ROOT/android/java/com/skary/games/MainActivity.java 2>&1 | grep -v 'bootstrap class path' || true

# 5) dex
$BT/d8 --release --min-api 21 --lib $PLATFORM --output $BUILD $BUILD/classes/com/skary/games/*.class

# 6) حط classes.dex جوه الـ APK
cd $BUILD && cp base.apk unsigned.apk && zip -q -j unsigned.apk classes.dex

# 7) محاذاة + توقيع
$BT/zipalign -f -p 4 unsigned.apk aligned.apk
KS=$ROOT/keystore/3skary-games.jks
KS_PASS_FILE=$ROOT/keystore/keystore-password.txt
if [ ! -f "$KS" ]; then
  mkdir -p $ROOT/keystore
  $JAVA_HOME/bin/keytool -genkeypair -v \
    -keystore "$KS" -alias skarygames -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$(cat $KS_PASS_FILE)" -keypass "$(cat $KS_PASS_FILE)" \
    -dname "CN=3SKARY GAMES, OU=Games, O=3SKARY, L=Cairo, C=EG" >/dev/null 2>&1
fi
$BT/apksigner sign --ks "$KS" --ks-key-alias skarygames \
  --ks-pass "file:$KS_PASS_FILE" \
  --out $OUT/$APK_NAME aligned.apk
$BT/apksigner verify --print-certs $OUT/$APK_NAME | head -3

echo "APK: $OUT/$APK_NAME"
ls -la $OUT/$APK_NAME

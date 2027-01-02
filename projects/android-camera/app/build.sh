#!/bin/bash
set -eu
cd "$(dirname "$0")"
B=${B:-../sdk/android-15}
A=${A:-../sdk/android-35/android.jar}
export PATH="$B:$PATH"
mkdir -p build/classes
aapt2 compile --dir res -o build/resources.zip
aapt2 link --manifest AndroidManifest.xml -I "$A" -o build/raw.apk build/resources.zip
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -bootclasspath "$A:$B/core-lambda-stubs.jar" -encoding UTF-8 -d build/classes Main.java Tour.java Pack.java
d8 --lib "$A" --min-api 29 --output build build/classes/ua/hranky/tourcam/*.class
zip -qj build/raw.apk build/classes.dex
zipalign -f 4 build/raw.apk build/aligned.apk
: "${PASS:?Set PASS for the local signing key}"
if [ ! -e ../local.p12 ];then
keytool -genkeypair -alias tour -keystore ../local.p12 -storepass:env PASS -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Hranky Tour Camera"
fi
apksigner sign --ks ../local.p12 --ks-pass env:PASS --out ../HrankyCamera-0.3.apk build/aligned.apk
apksigner verify --verbose ../HrankyCamera-0.3.apk

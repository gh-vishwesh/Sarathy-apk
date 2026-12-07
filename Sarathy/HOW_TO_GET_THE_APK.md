# SARATHY for Android: how to get the APK

This folder is the complete Android app. Everything (Tamil/English/Hindi guidance for all 34
situations, all photos) is inside the app, so it works with **no internet** on any phone
running **Android 5.0 or newer**.

## Option A: build it on GitHub (no installs on your computer)

1. Sign in at github.com and create a **new private repository** (for example `sarathy-android`).
2. Click **"uploading an existing file"**, drag in **everything inside this folder**
   (including the hidden `.github` folder; if your file browser hides it, upload the
   `.github/workflows/build-apk.yml` file to that same path with "Add file > Create new file").
3. Commit. Open the **Actions** tab: "Build SARATHY APK" runs by itself (about 4 to 6 minutes).
4. Open the finished run, scroll to **Artifacts**, download **SARATHY-apk** and unzip it.
   You get `SARATHY.apk`.

## Option B: Android Studio (on a personal computer)

1. Install Android Studio, then **File > Open** this folder.
2. Let it sync, then **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
3. For the signed release: **Build > Generate Signed App Bundle / APK > APK**, using
   `app/sarathy-release.jks`, alias `sarathy`, password `sarathy-change-me`.

## Installing on a phone

Copy `SARATHY.apk` to the phone (WhatsApp, USB cable, Bluetooth, Drive), tap it, and
allow "Install unknown apps" for the app you opened it from when Android asks.

## What works offline, and what needs a one-time setup on the phone

| Feature | Offline? |
|---|---|
| Pictures, all guidance text, 3 languages, search | Yes, always |
| Helpline call buttons | Yes (opens the dialler; the user presses call) |
| **Listen to solution** (text-to-speech) | Yes, once the phone has the Tamil/Hindi voice. If missing, SARATHY opens the voice download screen: download once with internet |
| **Speak** (voice input) | Tamil, Hindi and English work with internet. Without internet it needs the offline speech pack for that language (Settings > Google > Voice > Offline speech recognition). The app asks for microphone permission the first time |
| Official complaint websites | Need internet |

## Signing key: keep it safe

`app/sarathy-release.jks` is the app's signing key. Every future version must be signed
with the **same** file, or phones will refuse the update. Keep a backup, keep the GitHub
repository **private**, and change the password before sharing the app widely
(set `SARATHY_STORE_PASSWORD` / `SARATHY_KEY_PASSWORD`).

## Changing the content

All text lives in `app/src/main/assets/www/data.js` (made from SARATHY.py) and the screens in
`index.html`, `app.js`, `style.css` in the same folder. Photos are in `www/img`.
Raise `versionCode` in `app/build.gradle` for each new release.

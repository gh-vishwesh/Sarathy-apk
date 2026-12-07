package com.sarathy.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * SARATHY - offline civic and legal help.
 * The whole app (text, Tamil/English/Hindi content and photos) lives in assets/www,
 * so it works with no internet. This activity only adds what a web page cannot do
 * well on its own: the phone's text-to-speech, the phone's speech recogniser,
 * the dialler, the clipboard and opening official websites in the browser.
 */
public class MainActivity extends Activity implements TextToSpeech.OnInitListener {

    private static final int REQ_VOICE = 4101;      // fallback: system "speak now" dialog
    private static final int REQ_MIC = 4102;        // microphone permission
    private static final String GOOGLE_TTS = "com.google.android.tts";

    private WebView web;

    // ---- speech out
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private String ttsEngine = null;                 // null = phone default
    private boolean triedGoogleTts = false;
    private String pendingText = null;
    private String pendingLang = null;
    private volatile boolean repeatSpeech = false;
    private List<String> chunks = new ArrayList<>();

    // ---- speech in
    private SpeechRecognizer recognizer;
    private String voiceLang = "en-IN";
    private boolean triedOffline = false;
    private boolean listening = false;
    private String micPendingLang = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        if (Build.VERSION.SDK_INT >= 21) {
            getWindow().setStatusBarColor(0xFF0A2E6E);
        }

        web = new WebView(this);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);          // the app's own bundled pages only
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        if (Build.VERSION.SDK_INT >= 21) {
            s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        }

        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            // Anything that is not the bundled app (http links etc.) opens outside the app.
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleExternal(url);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleExternal(request.getUrl().toString());
            }
        });
        web.addJavascriptInterface(new Bridge(), "SarathyNative");
        web.loadUrl("file:///android_asset/www/index.html");

        tts = new TextToSpeech(this, this);
    }

    private boolean handleExternal(String url) {
        if (url.startsWith("file:///android_asset/")) return false;
        openExternal(url);
        return true;
    }

    private void openExternal(String url) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (ActivityNotFoundException e) {
            js("window.sarathyOnVoiceError(" + JSONObject.quote("No app found to open " + url) + ")");
        }
    }

    // ------------------------------------------------------------------ JS bridge
    private class Bridge {
        @JavascriptInterface
        public void speak(final String text, final String lang) {
            runOnUiThread(new Runnable() { public void run() { startSpeech(text, lang); } });
        }

        @JavascriptInterface
        public void stopSpeaking() {
            runOnUiThread(new Runnable() { public void run() { stopSpeech(null); } });
        }

        @JavascriptInterface
        public void listen(final String lang) {
            runOnUiThread(new Runnable() { public void run() { startVoice(lang); } });
        }

        @JavascriptInterface
        public void stopListening() {
            runOnUiThread(new Runnable() { public void run() { cancelVoice(true); } });
        }

        @JavascriptInterface
        public void dial(final String number) {
            runOnUiThread(new Runnable() {
                public void run() {
                    String digits = number.replaceAll("[^0-9]", "");
                    if (digits.isEmpty()) return;
                    try {
                        // ACTION_DIAL only opens the dialler with the number filled in;
                        // the user still presses the call button. No call permission needed.
                        startActivity(new Intent(Intent.ACTION_DIAL, Uri.parse("tel:" + digits)));
                    } catch (ActivityNotFoundException e) {
                        js("window.sarathyOnVoiceError(" + JSONObject.quote(
                                "This device cannot place phone calls. Please dial " + digits + " from a mobile phone.") + ")");
                    }
                }
            });
        }

        @JavascriptInterface
        public void openUrl(final String url) {
            if (url == null || !(url.startsWith("https://") || url.startsWith("http://"))) return;
            runOnUiThread(new Runnable() { public void run() { openExternal(url); } });
        }

        @JavascriptInterface
        public void copy(final String text) {
            runOnUiThread(new Runnable() {
                public void run() {
                    ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    if (cm != null) cm.setPrimaryClip(ClipData.newPlainText("SARATHY", text));
                }
            });
        }
    }

    // ------------------------------------------------------------------ speech out (TTS)
    @Override
    public void onInit(int status) {
        ttsReady = (status == TextToSpeech.SUCCESS);
        if (ttsReady) {
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onError(String id) { onChunkDone(id); }
                @Override public void onDone(String id) { onChunkDone(id); }
            });
            if (pendingText != null) {
                String t = pendingText, l = pendingLang;
                pendingText = null;
                startSpeech(t, l);
            }
        } else if (pendingText != null) {
            pendingText = null;
            stopSpeech("Text-to-speech is not available on this phone. Install \"Speech Services by Google\" and try again.");
        }
    }

    private boolean isInstalled(String pkg) {
        try {
            getPackageManager().getPackageInfo(pkg, 0);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /** Re-create the TTS engine (e.g. switch to Google TTS, which has Tamil and Hindi voices). */
    private void switchEngine(String engine, String text, String langTag) {
        try { if (tts != null) { tts.stop(); tts.shutdown(); } } catch (Exception ignored) { }
        ttsReady = false;
        ttsEngine = engine;
        pendingText = text;
        pendingLang = langTag;
        tts = new TextToSpeech(this, this, engine);
    }

    private void startSpeech(String text, String langTag) {
        if (tts == null) tts = ttsEngine == null ? new TextToSpeech(this, this) : new TextToSpeech(this, this, ttsEngine);
        if (!ttsReady) { pendingText = text; pendingLang = langTag; return; }

        Locale loc = toLocale(langTag);
        int ok = tts.isLanguageAvailable(loc);
        boolean missing = ok == TextToSpeech.LANG_MISSING_DATA || ok == TextToSpeech.LANG_NOT_SUPPORTED;

        // Many phones (Samsung, Xiaomi, Vivo...) use a default engine that has no Tamil or Hindi.
        // Google's engine usually has both, so switch to it once before giving up.
        if (missing && !triedGoogleTts && !GOOGLE_TTS.equals(ttsEngine) && isInstalled(GOOGLE_TTS)) {
            triedGoogleTts = true;
            switchEngine(GOOGLE_TTS, text, langTag);
            return;
        }
        if (!missing && tts.setLanguage(loc) < 0) missing = true;
        if (missing) {
            stopSpeech(voiceMissingMessage(langTag));
            try {
                Intent i = new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
                if (GOOGLE_TTS.equals(ttsEngine)) i.setPackage(GOOGLE_TTS);
                startActivity(i);
            } catch (Exception ignored) { }
            return;
        }
        tts.setSpeechRate(0.9f);
        chunks = splitForTts(text, Math.min(3500, TextToSpeech.getMaxSpeechInputLength()));
        repeatSpeech = true;
        js("window.sarathyOnSpeechState(true,null)");
        queueAll();
    }

    private void queueAll() {
        tts.stop();
        for (int i = 0; i < chunks.size(); i++) {
            Bundle params = new Bundle();
            tts.speak(chunks.get(i), TextToSpeech.QUEUE_ADD, params, "c" + i);
        }
    }

    // Repeat the whole solution until STOP is pressed, like the desktop version.
    private void onChunkDone(String id) {
        if (!repeatSpeech) return;
        if (("c" + (chunks.size() - 1)).equals(id)) {
            runOnUiThread(new Runnable() {
                public void run() {
                    if (!repeatSpeech) return;
                    web.postDelayed(new Runnable() {
                        public void run() { if (repeatSpeech) queueAll(); }
                    }, 600);
                }
            });
        }
    }

    private void stopSpeech(String message) {
        repeatSpeech = false;
        if (tts != null) tts.stop();
        js("window.sarathyOnSpeechState(false," + (message == null ? "null" : JSONObject.quote(message)) + ")");
    }

    private static List<String> splitForTts(String text, int max) {
        List<String> out = new ArrayList<>();
        StringBuilder cur = new StringBuilder();
        for (String part : text.split("(?<=[\\n.।?!])")) {
            if (cur.length() + part.length() > max && cur.length() > 0) {
                out.add(cur.toString());
                cur.setLength(0);
            }
            while (part.length() > max) {                 // extremely long sentence
                out.add(part.substring(0, max));
                part = part.substring(max);
            }
            cur.append(part);
        }
        if (cur.length() > 0) out.add(cur.toString());
        return out;
    }

    private static Locale toLocale(String tag) {
        if (tag == null) return new Locale("ta", "IN");
        String[] p = tag.split("-");
        return p.length > 1 ? new Locale(p[0], p[1]) : new Locale(p[0]);
    }

    private static String voiceMissingMessage(String tag) {
        String name = tag != null && tag.startsWith("ta") ? "Tamil" : tag != null && tag.startsWith("hi") ? "Hindi" : "English";
        return "The " + name + " voice is not installed on this phone yet. In the screen that opens now "
                + "(or Settings > Text-to-speech output > Speech Services by Google > Install voice data), "
                + "download the " + name + " voice once. After that it works without internet.";
    }

    // ------------------------------------------------------------------ speech in
    // In-app recogniser first: it works for Tamil and Hindi with internet, and offline once the
    // phone has that language's offline pack. Earlier versions forced offline-only recognition,
    // which fails on most phones for Tamil/Hindi because only the English pack is pre-installed.
    private void startVoice(String langTag) {
        voiceLang = langTag == null ? "en-IN" : langTag;
        stopSpeech(null);
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            startVoiceDialog(voiceLang);
            return;
        }
        if (Build.VERSION.SDK_INT >= 23
                && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            micPendingLang = voiceLang;
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
            return;
        }
        triedOffline = false;
        beginRecognizer(false);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode != REQ_MIC) return;
        String lang = micPendingLang == null ? voiceLang : micPendingLang;
        micPendingLang = null;
        if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
            triedOffline = false;
            voiceLang = lang;
            beginRecognizer(false);
        } else {
            // Without the microphone permission the system dialog (Google app) can still listen.
            startVoiceDialog(lang);
        }
    }

    private Intent recognizerIntent(String langTag, boolean offline) {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, langTag);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, langTag);
        i.putExtra(RecognizerIntent.EXTRA_ONLY_RETURN_LANGUAGE_PREFERENCE, true);
        i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        if (offline && Build.VERSION.SDK_INT >= 23) {
            i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
        }
        return i;
    }

    private void beginRecognizer(boolean offline) {
        destroyRecognizer();
        try {
            recognizer = SpeechRecognizer.createSpeechRecognizer(this);
        } catch (Exception e) {
            startVoiceDialog(voiceLang);
            return;
        }
        recognizer.setRecognitionListener(new RecognitionListener() {
            @Override public void onReadyForSpeech(Bundle params) { voiceState("listening"); }
            @Override public void onBeginningOfSpeech() { voiceState("hearing"); }
            @Override public void onRmsChanged(float rmsdB) { }
            @Override public void onBufferReceived(byte[] buffer) { }
            @Override public void onEndOfSpeech() { voiceState("processing"); }
            @Override public void onEvent(int eventType, Bundle params) { }

            @Override public void onPartialResults(Bundle b) {
                ArrayList<String> r = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (r != null && !r.isEmpty() && r.get(0).trim().length() > 0) {
                    js("window.sarathyOnVoicePartial && window.sarathyOnVoicePartial(" + JSONObject.quote(r.get(0)) + ")");
                }
            }

            @Override public void onResults(Bundle b) {
                listening = false;
                ArrayList<String> r = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                deliverResults(r);
                destroyRecognizer();
            }

            @Override public void onError(int error) {
                listening = false;
                handleRecognizerError(error);
            }
        });
        listening = true;
        voiceState("starting");
        try {
            recognizer.startListening(recognizerIntent(voiceLang, offline));
        } catch (Exception e) {
            listening = false;
            destroyRecognizer();
            startVoiceDialog(voiceLang);
        }
    }

    private void handleRecognizerError(int error) {
        destroyRecognizer();
        switch (error) {
            case SpeechRecognizer.ERROR_NETWORK:
            case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
            case SpeechRecognizer.ERROR_SERVER:
                // No internet: try once more with the phone's offline language pack.
                if (!triedOffline) { triedOffline = true; beginRecognizer(true); return; }
                voiceFail("offline");
                return;
            case SpeechRecognizer.ERROR_NO_MATCH:
            case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                voiceFail("nomatch");
                return;
            case SpeechRecognizer.ERROR_AUDIO:
                voiceFail("audio");
                return;
            case SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
                voiceFail("busy");
                return;
            case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
            case SpeechRecognizer.ERROR_CLIENT:
            default:
                // 12 = ERROR_LANGUAGE_NOT_SUPPORTED, 13 = ERROR_LANGUAGE_UNAVAILABLE (Android 12+),
                // and any other engine problem: hand over to the system "speak now" dialog,
                // which on most phones is the Google app and supports Tamil and Hindi.
                if (error == 12 || error == 13) {
                    if (!triedOffline) { triedOffline = true; beginRecognizer(true); return; }
                }
                startVoiceDialog(voiceLang);
        }
    }

    private void startVoiceDialog(String langTag) {
        Intent i = recognizerIntent(langTag, false);
        i.removeExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS);
        i.putExtra(RecognizerIntent.EXTRA_PROMPT, langTag.startsWith("ta") ? "பேசுங்கள்…"
                : langTag.startsWith("hi") ? "बोलिए…" : "Speak now…");
        try {
            voiceState("dialog");
            startActivityForResult(i, REQ_VOICE);
        } catch (ActivityNotFoundException e) {
            voiceFail("unavailable");
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQ_VOICE) return;
        ArrayList<String> res = data == null ? null : data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (resultCode == RESULT_OK) {
            deliverResults(res);
            return;
        }
        // RecognizerIntent.RESULT_* codes: 1 no match, 2 client, 3 server, 4 network, 5 audio.
        switch (resultCode) {
            case 1: voiceFail("nomatch"); break;
            case 3:
            case 4: voiceFail("offline"); break;
            case 5: voiceFail("audio"); break;
            case 2: voiceFail("unavailable"); break;
            default: voiceFail("cancel");   // user closed the dialog
        }
    }

    private void deliverResults(ArrayList<String> res) {
        if (res == null || res.isEmpty() || res.get(0).trim().length() == 0) {
            voiceFail("nomatch");
            return;
        }
        JSONArray alts = new JSONArray();
        for (String r : res) if (r != null && r.trim().length() > 0) alts.put(r);
        js("window.sarathyOnVoiceResult(" + JSONObject.quote(res.get(0)) + "," + alts.toString() + ")");
    }

    private void voiceState(String state) {
        js("window.sarathyOnVoiceState && window.sarathyOnVoiceState(" + JSONObject.quote(state) + ")");
    }

    private void voiceFail(String code) {
        listening = false;
        js("window.sarathyOnVoiceFail(" + JSONObject.quote(code) + "," + JSONObject.quote(voiceLang) + ")");
    }

    private void cancelVoice(boolean notify) {
        boolean was = listening;
        listening = false;
        if (recognizer != null) {
            try { recognizer.cancel(); } catch (Exception ignored) { }
        }
        destroyRecognizer();
        if (notify || was) voiceFail("cancel");
    }

    private void destroyRecognizer() {
        if (recognizer != null) {
            try { recognizer.destroy(); } catch (Exception ignored) { }
            recognizer = null;
        }
    }

    // ------------------------------------------------------------------ helpers
    private void js(final String code) {
        runOnUiThread(new Runnable() {
            public void run() { if (web != null) web.evaluateJavascript(code, null); }
        });
    }

    @Override
    public void onBackPressed() {
        if (listening) { cancelVoice(true); return; }
        web.evaluateJavascript("window.sarathyBack && window.sarathyBack()", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String handled) {
                if (handled == null || !handled.contains("1")) MainActivity.super.onBackPressed();
            }
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        // Stop audio and listening when the app goes to the background, so nothing plays or records unexpectedly.
        if (repeatSpeech) stopSpeech(null);
        if (listening) cancelVoice(false);
    }

    @Override
    protected void onDestroy() {
        repeatSpeech = false;
        destroyRecognizer();
        if (tts != null) { tts.stop(); tts.shutdown(); }
        if (web != null) { web.removeAllViews(); web.destroy(); }
        super.onDestroy();
    }
}

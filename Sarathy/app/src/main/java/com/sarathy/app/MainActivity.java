package com.sarathy.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * SARATHY - offline civic and legal help.
 * The whole app (text, Tamil/English/Hindi content and photos) lives in assets/www,
 * so it works with no internet. This activity only adds what a web page cannot do
 * well on its own: the phone's offline text-to-speech, the phone's speech recogniser,
 * the dialler, the clipboard and opening official websites in the browser.
 */
public class MainActivity extends Activity implements TextToSpeech.OnInitListener {

    private static final int REQ_VOICE = 4101;

    private WebView web;
    private TextToSpeech tts;
    private boolean ttsReady = false;

    // Text queued while the speech engine starts, and the repeat loop state.
    private String pendingText = null;
    private String pendingLang = null;
    private volatile boolean repeatSpeech = false;
    private List<String> chunks = new ArrayList<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        if (Build.VERSION.SDK_INT >= 21) {
            getWindow().setStatusBarColor(0xFF063B78);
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
            runOnUiThread(new Runnable() { public void run() { stopSpeech(false, null); } });
        }

        @JavascriptInterface
        public void listen(final String lang) {
            runOnUiThread(new Runnable() { public void run() { startVoice(lang); } });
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

    // ------------------------------------------------------------------ speech out (offline TTS)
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
            stopSpeech(true, "Text-to-speech is not available on this phone. Install \"Speech Services by Google\" and try again.");
        }
    }

    private void startSpeech(String text, String langTag) {
        if (tts == null) tts = new TextToSpeech(this, this);
        if (!ttsReady) { pendingText = text; pendingLang = langTag; return; }

        Locale loc = toLocale(langTag);
        int ok = tts.isLanguageAvailable(loc);
        if (ok == TextToSpeech.LANG_MISSING_DATA || ok == TextToSpeech.LANG_NOT_SUPPORTED) {
            stopSpeech(true, voiceMissingMessage(langTag));
            try {
                Intent i = new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
                startActivity(i);
            } catch (Exception ignored) { }
            return;
        }
        tts.setLanguage(loc);
        tts.setSpeechRate(0.9f);
        chunks = splitForTts(text, Math.min(3500, TextToSpeech.getMaxSpeechInputLength()));
        repeatSpeech = true;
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

    private void stopSpeech(boolean notify, String message) {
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
        return "The " + name + " voice is not installed on this phone yet. Open Settings > Text-to-speech output "
                + "(or the screen that opens now), download the " + name + " voice once, and then it works without internet.";
    }

    // ------------------------------------------------------------------ speech in (phone recogniser)
    private void startVoice(String langTag) {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, langTag);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, langTag);
        i.putExtra(RecognizerIntent.EXTRA_PROMPT, "Speak now • பேசுங்கள் • बोलिए");
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        if (Build.VERSION.SDK_INT >= 23) {
            i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);   // use the phone's offline language pack when present
        }
        try {
            startActivityForResult(i, REQ_VOICE);
        } catch (ActivityNotFoundException e) {
            js("window.sarathyOnVoiceError(" + JSONObject.quote(
                    "Voice input is not available on this phone. Install the Google app or a speech service, "
                            + "or use the pictures instead.") + ")");
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQ_VOICE) return;
        ArrayList<String> res = data == null ? null : data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (resultCode == RESULT_OK && res != null && !res.isEmpty() && res.get(0).trim().length() > 0) {
            js("window.sarathyOnVoiceResult(" + JSONObject.quote(res.get(0)) + ")");
        } else if (resultCode == RESULT_OK) {
            js("window.sarathyOnVoiceError(" + JSONObject.quote(
                    "I could not understand the speech. Please speak clearly and try again. "
                            + "Without internet, voice input needs the offline speech pack for this language "
                            + "(Settings > Google > Voice > Offline speech recognition).") + ")");
        } else {
            js("window.sarathyOnVoiceError(null)");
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
        // Keep reading even if the screen turns off? No: stop, so audio never plays unexpectedly.
        if (repeatSpeech) stopSpeech(false, null);
    }

    @Override
    protected void onDestroy() {
        repeatSpeech = false;
        if (tts != null) { tts.stop(); tts.shutdown(); }
        if (web != null) { web.removeAllViews(); web.destroy(); }
        super.onDestroy();
    }
}

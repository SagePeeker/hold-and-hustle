package com.holdandhustle.game;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.util.Log;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.Locale;
import java.util.Set;

public class MainActivity extends Activity implements TextToSpeech.OnInitListener {

    private static final String TAG = "HoldAndHustle";
    private static final String PREFS_NAME = "hold_and_hustle_prefs";
    private static final String CRASH_KEY = "last_crash_trace";

    private WebView webView;
    private TextToSpeech tts;
    private Runnable pendingSpeech;
    private Runnable unregisterBack;
    private boolean showingError;
    private volatile boolean ttsReady = false;
    private boolean ttsUnavailable;
    private volatile boolean destroyed = false;
    private volatile String selectedVoiceName = "Default";

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Capture any unexpected native crash trace so the user sees why instead of silent exit
        final Thread.UncaughtExceptionHandler prevHandler = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((thread, throwable) -> {
            try {
                String trace = stackTraceToString(throwable);
                Log.e(TAG, "Uncaught crash", throwable);
                getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                        .edit()
                        .putString(CRASH_KEY, trace)
                        .commit();
            } catch (Throwable ignored) {
            }
            if (prevHandler != null) {
                prevHandler.uncaughtException(thread, throwable);
            }
        });

        super.onCreate(savedInstanceState);

        try {
            // Check if a previous run left a crash trace (log it and clear it once opened safely)
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            String lastCrash = prefs.getString(CRASH_KEY, "");
            if (lastCrash != null && !lastCrash.isEmpty()) {
                Log.w(TAG, "Previous crash trace:\n" + lastCrash);
                prefs.edit().remove(CRASH_KEY).apply();
            }

            try {
                getWindow().setStatusBarColor(Color.TRANSPARENT);
                getWindow().setNavigationBarColor(Color.TRANSPARENT);
            } catch (Throwable ignored) {
            }

            webView = new WebView(this);
            webView.setBackgroundColor(Color.parseColor("#292524"));
            webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
            webView.setVerticalScrollBarEnabled(false);
            webView.setHorizontalScrollBarEnabled(false);

            WebSettings s = webView.getSettings();
            s.setJavaScriptEnabled(true);
            s.setDomStorageEnabled(true);
            s.setDatabaseEnabled(true);
            s.setAllowFileAccess(true);
            s.setAllowContentAccess(false);
            s.setBlockNetworkLoads(true);
            s.setCacheMode(WebSettings.LOAD_DEFAULT);
            s.setTextZoom(100);
            s.setUseWideViewPort(true);
            s.setLoadWithOverviewMode(true);
            try {
                s.setMediaPlaybackRequiresUserGesture(true);
            } catch (Throwable ignored) {
            }
            try {
                s.setAllowFileAccessFromFileURLs(true);
                s.setAllowUniversalAccessFromFileURLs(false);
            } catch (Throwable ignored) {
            }

            webView.setWebChromeClient(new WebChromeClient() {
                @Override
                public boolean onConsoleMessage(ConsoleMessage msg) {
                    if (msg != null && msg.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                        Log.e(TAG, "JS ERROR: " + msg.message() + " (" + msg.sourceId() + ":" + msg.lineNumber() + ")");
                    }
                    return super.onConsoleMessage(msg);
                }
            });

            webView.setWebViewClient(new WebViewClient() {
                @Override
                public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                    try {
                        if (request != null && request.isForMainFrame()) {
                            String desc = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && error != null)
                                    ? String.valueOf(error.getDescription())
                                    : "Page load error";
                            Log.e(TAG, "WebView main frame error: " + desc);
                            showFallbackError("Could not load game assets.\n" + desc);
                        }
                    } catch (Throwable ignored) {
                    }
                }

                @Override
                public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                    Log.e(TAG, "WebView render process gone");
                    try {
                        if (webView != null) {
                            webView.destroy();
                            webView = null;
                        }
                    } catch (Throwable ignored) {
                    }
                    showFallbackError("Graphics renderer restarted due to low memory. Tap Back and reopen Hold & Hustle.");
                    return true;
                }
            });

            webView.addJavascriptInterface(new AndroidBridge(getApplicationContext()), "AndroidBridge");

            // Attach content view FIRST before touching WindowInsetsController!
            setContentView(webView);

            // Defer immersive bar setup until DecorView is attached (fixes Android 11-16 NPE crash!)
            webView.post(() -> {
                if (destroyed) return;
                try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                        getWindow().setDecorFitsSystemWindows(false);
                    }
                } catch (Throwable ignored) {
                }
                hideSystemBars();
            });

            // Load game strictly offline from APK assets — works on ALL Android versions & OEM WebViews
            webView.loadUrl("file:///android_asset/game/index.html");

            if (Build.VERSION.SDK_INT >= 33) {
                unregisterBack = Api33BackHelper.register(this);
            }

        } catch (Throwable t) {
            Log.e(TAG, "Startup error", t);
            showFallbackError("Startup error:\n" + stackTraceToString(t));
        }
    }

    private void initTtsSafely() {
        if (destroyed || tts != null) return;
        try {
            tts = new TextToSpeech(getApplicationContext(), this);
        } catch (Throwable t) {
            Log.w(TAG, "TTS unavailable", t);
            tts = null;
            ttsReady = false;
            ttsUnavailable = true;
            pendingSpeech = null;
        }
    }

    private void showFallbackError(String message) {
        showingError = true;
        try {
            ScrollView scroll = new ScrollView(this);
            scroll.setBackgroundColor(Color.parseColor("#292524"));
            LinearLayout box = new LinearLayout(this);
            box.setOrientation(LinearLayout.VERTICAL);
            box.setPadding(48, 72, 48, 72);

            TextView title = new TextView(this);
            title.setText("Hold & Hustle — Diagnostic");
            title.setTextColor(Color.parseColor("#facc15"));
            title.setTextSize(20f);
            box.addView(title);

            TextView body = new TextView(this);
            body.setText(message);
            body.setTextColor(Color.parseColor("#fffbeb"));
            body.setTextSize(13f);
            body.setPadding(0, 28, 0, 0);
            body.setTextIsSelectable(true);
            box.addView(body);

            scroll.addView(box);
            setContentView(scroll);
        } catch (Throwable ignored) {
        }
    }

    private static String stackTraceToString(Throwable t) {
        StringWriter sw = new StringWriter();
        t.printStackTrace(new PrintWriter(sw));
        return sw.toString();
    }

    @Override
    public void onInit(int status) {
        if (destroyed) return;
        Runnable request = pendingSpeech;
        pendingSpeech = null;
        ttsUnavailable = true;
        if (status != TextToSpeech.SUCCESS) return;
        try {
            TextToSpeech engine = tts;
            if (engine == null || !pickBestOfflineVoice(engine, Locale.getDefault())) return;
            ttsUnavailable = false;
            ttsReady = true;
            if (request != null) request.run();
        } catch (Throwable t) {
            Log.w(TAG, "TTS onInit failed", t);
            ttsReady = false;
        }
    }

    private static boolean isInstalledEnglishVoice(Voice voice) {
        if (voice == null || voice.getLocale() == null || voice.getName() == null
                || !"en".equalsIgnoreCase(voice.getLocale().getLanguage())
                || voice.isNetworkConnectionRequired()) return false;
        Set<String> features = voice.getFeatures();
        return features == null || !features.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED);
    }

    private boolean pickBestOfflineVoice(TextToSpeech engine, Locale deviceLoc) {
        try {
            Set<Voice> voices = engine.getVoices();
            if (voices == null || voices.isEmpty()) return false;
            String devCountry = deviceLoc.getCountry() != null ? deviceLoc.getCountry().toLowerCase(Locale.ROOT) : "";
            Voice best = null;
            int bestScore = Integer.MIN_VALUE;
            for (Voice v : voices) {
                if (!isInstalledEnglishVoice(v)) continue;
                String name = v.getName().toLowerCase(Locale.ROOT);
                String country = v.getLocale().getCountry() != null ? v.getLocale().getCountry().toLowerCase(Locale.ROOT) : "";
                int score = v.getQuality() * 10; // QUALITY_VERY_HIGH=500 -> 5000, HIGH=400, NORMAL=300
                if (!devCountry.isEmpty() && devCountry.equals(country)) score += 350;
                else if ("us".equals(country) || "in".equals(country) || "gb".equals(country)) score += 180;
                if (name.contains("neural") || name.contains("natural") || name.contains("wavenet")
                        || name.contains("studio") || name.contains("enhanced")) score += 450;
                if (name.contains("-local") || name.contains("iom") || name.contains("tpf")
                        || name.contains("tpd") || name.contains("sfg") || name.contains("enc")
                        || name.contains("end") || name.contains("ene") || name.contains("iol")) score += 220;
                if (name.contains("espeak") || name.contains("pico") || name.contains("compact")) score -= 2000;
                if (score > bestScore || (score == bestScore && best != null && v.getName().compareTo(best.getName()) < 0)) {
                    bestScore = score;
                    best = v;
                }
            }
            if (best != null && engine.setVoice(best) == TextToSpeech.SUCCESS
                    && isInstalledEnglishVoice(engine.getVoice())) {
                selectedVoiceName = best.getName() + " (" + best.getLocale().toLanguageTag() + ")";
                Log.i(TAG, "Selected natural voice: " + selectedVoiceName);
                return true;
            }
        } catch (Throwable t) {
            Log.w(TAG, "Voice selection skipped", t);
        }
        return false;
    }

    private void hideSystemBars() {
        try {
            View decor = getWindow() != null ? getWindow().getDecorView() : null;
            if (decor == null || decor.getWindowToken() == null) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                WindowInsetsController ctrl = decor.getWindowInsetsController();
                if (ctrl != null) {
                    ctrl.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    ctrl.hide(WindowInsets.Type.systemBars());
                }
            } else {
                @SuppressWarnings("deprecation")
                int flags = View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
                decor.setSystemUiVisibility(flags);
            }
        } catch (Throwable ignored) {
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && !destroyed) hideSystemBars();
    }

    // Keep Android 13 classes out of the activity's method signatures on older devices.
    private static final class Api33BackHelper {
        static Runnable register(MainActivity activity) {
            android.window.OnBackInvokedDispatcher dispatcher = activity.getOnBackInvokedDispatcher();
            android.window.OnBackInvokedCallback back = activity::onBackPressed;
            dispatcher.registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, back);
            return () -> dispatcher.unregisterOnBackInvokedCallback(back);
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (destroyed || isFinishing()) return;
        if (showingError || webView == null) {
            finish();
            return;
        }
        // Only an explicit false from the title may exit. A null response from a
        // loading or interrupted renderer must never close an in-progress run.
        webView.evaluateJavascript("typeof window.HH_ON_BACK === 'function' && window.HH_ON_BACK() === false",
                shouldExit -> {
                    if ("true".equals(shouldExit) && !destroyed && !isFinishing()) finish();
                });
    }

    @Override
    protected void onPause() {
        pendingSpeech = null;
        try {
            if (webView != null) {
                webView.evaluateJavascript("window.HH_ON_APP_PAUSE && window.HH_ON_APP_PAUSE()", null);
                webView.onPause();
            }
        } catch (Throwable ignored) {
        }
        try {
            if (tts != null) tts.stop();
        } catch (Throwable ignored) {
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        try {
            if (webView != null) {
                webView.onResume();
                webView.evaluateJavascript("window.HH_ON_APP_RESUME && window.HH_ON_APP_RESUME()", null);
                webView.post(this::hideSystemBars);
            }
        } catch (Throwable ignored) {
        }
    }

    @Override
    protected void onDestroy() {
        destroyed = true;
        pendingSpeech = null;
        if (unregisterBack != null) unregisterBack.run();
        try {
            if (tts != null) {
                tts.stop();
                tts.shutdown();
                tts = null;
            }
        } catch (Throwable ignored) {
        }
        try {
            if (webView != null) {
                webView.destroy();
                webView = null;
            }
        } catch (Throwable ignored) {
        }
        super.onDestroy();
    }

    // Isolate API 31 VibratorManager class reference to avoid VerifyError on older Android builds
    private static final class Api31VibratorHelper {
        static Vibrator get(Context ctx) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                VibratorManager vm = (VibratorManager) ctx.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                return vm != null ? vm.getDefaultVibrator() : null;
            }
            return null;
        }
    }

    public class AndroidBridge {
        private final Context ctx;
        private final SharedPreferences prefs;

        AndroidBridge(Context ctx) {
            this.ctx = ctx;
            this.prefs = ctx.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        }

        @JavascriptInterface
        public boolean isNative() {
            return true;
        }

        @JavascriptInterface
        public String getVoiceInfo() {
            return selectedVoiceName;
        }

        @JavascriptInterface
        public void speakAtVolume(String text, float pitch, float rate, float volume) {
            if (destroyed || text == null || text.trim().isEmpty() || volume <= 0f) return;
            runOnUiThread(() -> {
                // Device speech is opt-in. Never initialize it on launch.
                if (destroyed || ttsUnavailable) return;
                if (!ttsReady) {
                    pendingSpeech = () -> speakAtVolume(text, pitch, rate, volume);
                    initTtsSafely();
                    return;
                }
                try {
                    TextToSpeech engine = tts;
                    if (engine == null || destroyed || !isInstalledEnglishVoice(engine.getVoice())) return;
                    float p = Math.max(0.6f, Math.min(1.5f, pitch));
                    float r = Math.max(0.7f, Math.min(1.4f, rate));
                    engine.setPitch(p);
                    engine.setSpeechRate(r);
                    Bundle options = new Bundle();
                    options.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, Math.min(1f, volume));
                    engine.speak(text, TextToSpeech.QUEUE_FLUSH, options, "hh_" + System.currentTimeMillis());
                } catch (Throwable ignored) {
                }
            });
        }

        @JavascriptInterface
        public void stopSpeech() {
            runOnUiThread(() -> {
                pendingSpeech = null;
                try {
                    if (tts != null) tts.stop();
                } catch (Throwable ignored) {
                }
            });
        }

        @JavascriptInterface
        public void vibrate(String patternStr) {
            try {
                Vibrator vibrator;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    vibrator = Api31VibratorHelper.get(ctx);
                } else {
                    @SuppressWarnings("deprecation")
                    Vibrator v = (Vibrator) ctx.getSystemService(Context.VIBRATOR_SERVICE);
                    vibrator = v;
                }
                if (vibrator == null || !vibrator.hasVibrator() || patternStr == null) return;
                String[] raw = patternStr.split(",");
                long[] vals = new long[raw.length];
                int count = 0;
                for (String s : raw) {
                    try {
                        vals[count++] = Math.max(10L, Long.parseLong(s.trim()));
                    } catch (NumberFormatException ignored) {
                    }
                }
                if (count == 0) return;
                if (count == 1) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        vibrator.vibrate(VibrationEffect.createOneShot(vals[0], VibrationEffect.DEFAULT_AMPLITUDE));
                    } else {
                        @SuppressWarnings("deprecation")
                        long ms = vals[0];
                        vibrator.vibrate(ms);
                    }
                } else {
                    long[] timings = new long[count + 1];
                    timings[0] = 0L;
                    System.arraycopy(vals, 0, timings, 1, count);
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        vibrator.vibrate(VibrationEffect.createWaveform(timings, -1));
                    } else {
                        @SuppressWarnings("deprecation")
                        long[] t = timings;
                        vibrator.vibrate(t, -1);
                    }
                }
            } catch (Throwable ignored) {
            }
        }

        @JavascriptInterface
        public void saveState(String json) {
            try {
                prefs.edit().putString("save_v1", json).apply();
            } catch (Throwable ignored) {
            }
        }

        @JavascriptInterface
        public String loadState() {
            try {
                return prefs.getString("save_v1", "");
            } catch (Throwable ignored) {
                return "";
            }
        }
    }
}

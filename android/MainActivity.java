package io.github.nmstay.minigames;

import android.app.Activity;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/index.html";
    private WebView browser;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout container = new FrameLayout(this);
        browser = new WebView(this);
        browser.setBackgroundColor(0xff181433);
        container.addView(browser, new FrameLayout.LayoutParams(-1, -1));
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            container.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets bars = insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(container);
        WebSettings prefs = browser.getSettings();
        prefs.setAllowFileAccess(false);
        prefs.setAllowContentAccess(false);
        prefs.setBlockNetworkLoads(true);
        prefs.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        prefs.setDomStorageEnabled(true);
        prefs.setJavaScriptEnabled(true);
        prefs.setSupportMultipleWindows(false);
        prefs.setSupportZoom(false);
        prefs.setCacheMode(WebSettings.LOAD_NO_CACHE);
        browser.setWebViewClient(new LocalPages());
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        browser.loadUrl(HOME);
    }

    private final class LocalPages extends WebViewClient {
        // Serve only the generated hub and the ten game paths from this APK.
        private boolean allowed(Uri uri) {
            String path = uri.getEncodedPath();
            return "https".equals(uri.getScheme()) && HOST.equals(uri.getEncodedAuthority())
                && path != null && path.matches("/([a-z0-9-]+/)?index[.]html");
        }

        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !request.isForMainFrame() || !allowed(request.getUrl());
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (allowed(uri) && "GET".equals(request.getMethod())) {
                try {
                    return new WebResourceResponse("text/html", "UTF-8", 200, "OK",
                        Collections.singletonMap("Cache-Control", "no-store"),
                        getAssets().open("web" + uri.getEncodedPath()));
                } catch (IOException ignored) { /* Reject unknown paths locally. */ }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override public void onPageFinished(WebView view, String url) {
            view.clearHistory();
        }
    }

    private void back() {
        if (!HOME.equals(browser.getUrl())) browser.loadUrl(HOME);
        else finish();
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { back(); }

    @Override protected void onPause() {
        browser.evaluateJavascript(
            "if(typeof mode!=='undefined' && mode==='playing' && !paused) pause()", null);
        browser.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        browser.onResume();
    }

    @Override protected void onDestroy() {
        ((FrameLayout) browser.getParent()).removeView(browser);
        browser.destroy();
        super.onDestroy();
    }
}

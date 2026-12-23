package com.simplymadestudio.workroaster;

import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.splashscreen.SplashScreenViewProvider;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {

    /** Longest the launch screen may wait for the page, in case it never reports. */
    private static final long LAUNCH_TIMEOUT_MS = 5000;
    private static final long LAUNCH_FADE_MS = 220;

    /** The page has drawn its first screen (BarsPlugin.ready), or time is up. */
    private boolean pageReady = false;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Keep Android's launch screen up until the page has something to
        // show. Without this it disappears as soon as the (still empty)
        // window exists, leaving a blank screen while the page loads.
        setTheme(LaunchTheme.style(this)); // Android 11 and older
        SplashScreen launch = SplashScreen.installSplashScreen(this);
        launch.setKeepOnScreenCondition(() -> !pageReady);
        launch.setOnExitAnimationListener(this::fadeLaunchScreen);
        new Handler(Looper.getMainLooper()).postDelayed(this::showPage, LAUNCH_TIMEOUT_MS);

        // App-local plugins must be registered before the bridge starts.
        registerPlugin(SaveFilePlugin.class);
        registerPlugin(VibratePlugin.class);
        registerPlugin(ClockPlugin.class);
        registerPlugin(BarsPlugin.class);
        super.onCreate(savedInstanceState);

        // Page colour behind and inside the still-empty WebView.
        bridge.getWebView().setBackgroundColor(LaunchTheme.pageColor(this));

        // An app, not a web page: no pinch or double-tap zoom, no zoom
        // buttons. (Text size still follows the phone's font-size setting.)
        WebSettings settings = bridge.getWebView().getSettings();
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);

        // Defence in depth. Capacitor serves two internal routes to the page:
        // /_capacitor_file_/ (any file in the app's private storage) and
        // /_capacitor_content_/ (other apps' content, read as WorkRoaster).
        // WorkRoaster never uses them; only a script running inside the app
        // could, and the Content-Security-Policy already stops foreign
        // scripts. Closing them means even an injected script would find
        // nothing to read. The check mirrors Capacitor's own (decoded path
        // prefix), so no URL spelling reaches one and not the other.
        bridge.setWebViewClient(
            new BridgeWebViewClient(bridge) {
                @Override
                public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                    if (isInternalFileRoute(request.getUrl())) {
                        return new WebResourceResponse("text/plain", "utf-8", 403, "Forbidden", null, null);
                    }
                    return super.shouldInterceptRequest(view, request);
                }
            }
        );
    }

    /** Let the launch screen go. */
    void showPage() {
        pageReady = true;
        // The launch screen checks the condition on the next frame; make sure there is one.
        getWindow().getDecorView().invalidate();
    }

    /** Dissolve the launch screen into the page. Its clock mark glides to where
     *  the page draws the same mark (the two centres differ when the page
     *  doesn't reach under the system bars, on older WebViews). */
    private void fadeLaunchScreen(SplashScreenViewProvider launch) {
        View web = bridge == null ? null : bridge.getWebView();
        View mark = launch.getIconView();
        if (web != null && mark.getHeight() > 0) {
            int[] page = new int[2];
            int[] icon = new int[2];
            web.getLocationInWindow(page);
            mark.getLocationInWindow(icon);
            float dy = (page[1] + web.getHeight() / 2f) - (icon[1] + mark.getHeight() / 2f);
            mark.animate().translationYBy(dy).setDuration(LAUNCH_FADE_MS).start();
        }
        launch.getView().animate().alpha(0f).setDuration(LAUNCH_FADE_MS).withEndAction(() -> {
            launch.remove();
            // Removing it resets the bar icons to the window theme's.
            BarsPlugin bars = bars();
            if (bars != null) bars.repaint();
        }).start();
    }

    private BarsPlugin bars() {
        return bridge == null || bridge.getPlugin("Bars") == null ? null : (BarsPlugin) bridge.getPlugin("Bars").getInstance();
    }

    static boolean isInternalFileRoute(Uri url) {
        String path = url == null ? null : url.getPath();
        return path != null && (path.startsWith(Bridge.CAPACITOR_FILE_START) || path.startsWith(Bridge.CAPACITOR_CONTENT_START));
    }
}

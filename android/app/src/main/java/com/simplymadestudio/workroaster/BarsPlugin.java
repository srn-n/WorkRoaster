package com.simplymadestudio.workroaster;

import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Build;
import android.view.Window;
import android.webkit.WebView;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Keeps the status and navigation bars in step with the theme picked in the
 * app: the window background behind them is the page colour, and the icons
 * are light on a dark page, dark on a light one. The page draws its own
 * matching strip under the status bar (styles.css .status-bar-scrim). Both
 * are re-applied after Android or Capacitor reset them (resume, dark-mode
 * switch, rotation).
 */
@CapacitorPlugin(name = "Bars")
public class BarsPlugin extends Plugin {

    /** The last page colour, re-applied when the system resets the window
     *  background (Capacitor's SystemBars does on every configuration change:
     *  dark mode, rotation, font size, folding). */
    private Integer lastColor = null;
    /** Whether the page is dark (light status-bar icons), or null if unknown. */
    private Boolean lastDark = null;

    /** Start in the theme used last time instead of the phone's light/dark
     *  look (which Capacitor's SystemBars paints first). */
    @Override
    public void load() {
        super.load();
        lastColor = LaunchTheme.pageColor(getContext());
        lastDark = LaunchTheme.isDark(getContext());
    }

    /**
     * Called once by the page when its first screen is rendered. Resolves when
     * that screen can really be drawn and the launch screen has been let go,
     * which is the page's cue to start its loading animation.
     */
    @PluginMethod
    public void ready(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            final boolean[] done = { false };
            final Runnable show = () -> {
                if (done[0]) return;
                done[0] = true;
                if (getActivity() instanceof MainActivity) ((MainActivity) getActivity()).showPage();
                call.resolve();
            };
            ViewCompat.requestApplyInsets(getActivity().getWindow().getDecorView());
            bridge.getWebView().postVisualStateCallback(1, new WebView.VisualStateCallback() {
                @Override
                public void onComplete(long requestId) {
                    show.run();
                }
            });
            bridge.getWebView().postDelayed(show, 600);
        });
    }

    void repaint() {
        if (lastColor != null) paint(lastColor);
    }

    @Override
    protected void handleOnConfigurationChanged(Configuration newConfig) {
        super.handleOnConfigurationChanged(newConfig);
        if (lastColor == null) return;
        final int color = lastColor;
        // After SystemBars has handled the same change (it resets both the
        // background and the icon colour to the system's light/dark mode,
        // which can differ from the theme picked in the app).
        getActivity().getWindow().getDecorView().post(() -> paint(color));
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        repaint();
        // SystemBars queues its own first paint while starting; go after it.
        getActivity().getWindow().getDecorView().post(this::repaint);
    }

    private void paint(int color) {
        Window window = getActivity().getWindow();
        window.getDecorView().setBackgroundColor(color);
        bridge.getWebView().setBackgroundColor(color);
        if (lastDark != null) {
            WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(window, window.getDecorView());
            bars.setAppearanceLightStatusBars(!lastDark);
            bars.setAppearanceLightNavigationBars(!lastDark);
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) {
            setLegacyBarColors(window, color);
        }
    }

    @PluginMethod
    public void setColor(PluginCall call) {
        String value = call.getString("color", "");
        if (value == null || !value.matches("#[0-9a-fA-F]{6}")) {
            call.reject("Expected a colour like #rrggbb.");
            return;
        }
        final int color = Color.parseColor(value);
        lastColor = color;
        if (call.getData().has("dark")) lastDark = call.getBoolean("dark", false);
        final String visual = call.getString("visual");
        final String mode = call.getString("mode");
        getActivity().runOnUiThread(() -> {
            if (visual != null && mode != null) LaunchTheme.save(getActivity(), visual, mode);
            paint(color);
            call.resolve();
        });
    }

    @SuppressWarnings("deprecation")
    private static void setLegacyBarColors(Window window, int color) {
        // Transparent status bar: what shows through is either the page's own
        // status strip (drawn edge to edge) or the window background painted
        // above, never a separate flat band.
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(color);
    }
}

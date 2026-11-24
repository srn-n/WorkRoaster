package com.simplymadestudio.workroaster;

import android.graphics.Color;
import android.os.Build;
import android.view.Window;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Paints the status and navigation bars in the page colour of the theme in
 * use, so the strip behind the clock and icons matches the app instead of
 * Android's default dark window colour. On Android 15+ the bars are
 * transparent and the page shows through; older versions get the colour
 * set on the bars themselves.
 */
@CapacitorPlugin(name = "Bars")
public class BarsPlugin extends Plugin {

    @PluginMethod
    public void setColor(PluginCall call) {
        String value = call.getString("color", "");
        if (value == null || !value.matches("#[0-9a-fA-F]{6}")) {
            call.reject("Expected a colour like #rrggbb.");
            return;
        }
        final int color = Color.parseColor(value);
        getActivity().runOnUiThread(() -> {
            Window window = getActivity().getWindow();
            window.getDecorView().setBackgroundColor(color);
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.VANILLA_ICE_CREAM) {
                setLegacyBarColors(window, color);
            }
            call.resolve();
        });
    }

    @SuppressWarnings("deprecation")
    private static void setLegacyBarColors(Window window, int color) {
        window.setStatusBarColor(color);
        window.setNavigationBarColor(color);
    }
}

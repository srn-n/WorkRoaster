package com.simplymadestudio.workroaster;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.os.Build;
import androidx.annotation.StyleRes;
import androidx.core.content.ContextCompat;

/**
 * Remembers which theme was picked in the app (colour theme + light / dark /
 * match system) so the next launch starts in it: the page itself can only say
 * so once it has loaded, which is too late for the first second on screen.
 */
final class LaunchTheme {

    private static final String PREFS = "launch_theme";
    private static final String VISUAL = "visual";
    private static final String MODE = "mode";

    private LaunchTheme() {}

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static void save(Activity activity, String visual, String mode) {
        prefs(activity).edit().putString(VISUAL, visual).putString(MODE, mode).apply();
        // Android 12+ draws the launch screen itself, before the app runs,
        // and remembers the theme to use for it.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            activity.getSplashScreen().setSplashScreenTheme(style(activity));
        }
    }

    static boolean isDark(Context context) {
        String mode = prefs(context).getString(MODE, "system");
        if ("dark".equals(mode)) return true;
        if ("light".equals(mode)) return false;
        int night = context.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return night == Configuration.UI_MODE_NIGHT_YES;
    }

    /** The page colour of that theme. */
    static int pageColor(Context context) {
        boolean dark = isDark(context);
        int color;
        switch (prefs(context).getString(VISUAL, "classic")) {
            case "sky":
                color = dark ? R.color.launch_sky_dark_bg : R.color.launch_sky_light_bg;
                break;
            case "sage":
                color = dark ? R.color.launch_sage_dark_bg : R.color.launch_sage_light_bg;
                break;
            case "plum":
                color = dark ? R.color.launch_plum_dark_bg : R.color.launch_plum_light_bg;
                break;
            default:
                color = dark ? R.color.launch_classic_dark_bg : R.color.launch_classic_light_bg;
        }
        return ContextCompat.getColor(context, color);
    }

    /** The launch-screen style (values/launch_themes.xml) for that theme. */
    @StyleRes
    static int style(Context context) {
        String mode = prefs(context).getString(MODE, "system");
        switch (prefs(context).getString(VISUAL, "classic")) {
            case "sky":
                return pick(mode, R.style.AppTheme_NoActionBarLaunch_SkySystem, R.style.AppTheme_NoActionBarLaunch_SkyLight, R.style.AppTheme_NoActionBarLaunch_SkyDark);
            case "sage":
                return pick(mode, R.style.AppTheme_NoActionBarLaunch_SageSystem, R.style.AppTheme_NoActionBarLaunch_SageLight, R.style.AppTheme_NoActionBarLaunch_SageDark);
            case "plum":
                return pick(mode, R.style.AppTheme_NoActionBarLaunch_PlumSystem, R.style.AppTheme_NoActionBarLaunch_PlumLight, R.style.AppTheme_NoActionBarLaunch_PlumDark);
            default:
                return pick(mode, R.style.AppTheme_NoActionBarLaunch, R.style.AppTheme_NoActionBarLaunch_ClassicLight, R.style.AppTheme_NoActionBarLaunch_ClassicDark);
        }
    }

    private static int pick(String mode, int system, int light, int dark) {
        return "dark".equals(mode) ? dark : "light".equals(mode) ? light : system;
    }
}

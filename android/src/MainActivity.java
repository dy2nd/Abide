package app.abide.vineyard;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;

public final class MainActivity extends Activity {
    // Accessed on the Android main thread only. A periodic update must share
    // this WebView while the activity exists, even when it is behind another app.
    static AbideWeb live;
    private AbideWeb page;
    private static final int NOTIFY = 603;
    private String requestedTime;

    // Called by the foreground JS bridge. Only an explicit opt-in may ask
    // Android for permission. Cancelling before the callback voids the request.
    synchronized boolean setReminder(String time){
        if ("".equals(time)){
            requestedTime = null;
            return DailyReminder.set(this, "");
        }
        if (!ReminderSchedule.valid(time)) return false;
        if (android.os.Build.VERSION.SDK_INT >= 33 &&
                checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
                        != android.content.pm.PackageManager.PERMISSION_GRANTED){
            boolean ask = requestedTime == null;
            requestedTime = time;
            if (ask) runOnUiThread(() -> {
                if (!isFinishing() && !isDestroyed() && requestedTime != null) {
                    requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, NOTIFY);
                }
            });
            return true;
        }
        requestedTime = null;
        return DailyReminder.set(this, time);
    }

    @Override protected synchronized void onSaveInstanceState(Bundle state){
        state.putString("requestedTime", requestedTime);
        super.onSaveInstanceState(state);
    }

    @Override public synchronized void onRequestPermissionsResult(int code, String[] permissions, int[] grants){
        super.onRequestPermissionsResult(code, permissions, grants);
        if (code != NOTIFY || requestedTime == null) return;
        String time = requestedTime;
        requestedTime = null;
        boolean granted = grants.length > 0 && grants[0] == android.content.pm.PackageManager.PERMISSION_GRANTED;
        DailyReminder.set(this, granted ? time : "");
        if (!isDestroyed()) page.web.evaluateJavascript("window.dispatchEvent(new Event('abide-reminder'))",null);
    }


    @Override protected void onCreate(Bundle state){
        super.onCreate(state);
        if (state != null) requestedTime = state.getString("requestedTime");
        DailyReminder.refresh(this, null);
        WidgetRefreshService.finishActive();
        page=new AbideWeb(this);
        live=page;
        page.village.set(getIntent().getBooleanExtra("village",false));
        page.web.setBackgroundColor(Color.rgb(252,250,246));
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        getWindow().setStatusBarColor(Color.rgb(252,250,246));
        if(android.os.Build.VERSION.SDK_INT>=35){
            getWindow().getDecorView().setOnApplyWindowInsetsListener((view,insets)->{
                Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                view.setPadding(bars.left,bars.top,bars.right,bars.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(page.web);
        String callback=page.callback(getIntent());
        page.web.loadUrl(callback==null?AbideWeb.HOME:callback);
        page.checkForUpdate();
        WidgetRefreshService.ensureScheduled(this);
    }

    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        String callback=page.callback(intent);
        if(callback!=null){
            WidgetRefreshService.finishActive();
            page.web.loadUrl(callback);
        }else if(intent.getBooleanExtra("village",false)){
            page.village.set(true);
            page.web.evaluateJavascript("if(window.openAbideVillage && AbideAndroid.openVillageOnStart()) window.openAbideVillage()",null);
        }
    }

    @Override public void onBackPressed(){
        page.web.evaluateJavascript("(function(){const d=[...document.querySelectorAll('dialog[open]')].pop();if(d){d.close();return true}return false})()",value->{
            if(!"true".equals(value))moveTaskToBack(true);
        });
    }

    @Override protected void onDestroy(){
        if(live==page){
            WidgetRefreshService.finishActive();
            live=null;
        }
        page.destroy();
        super.onDestroy();
    }
}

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

    @Override protected void onCreate(Bundle state){
        super.onCreate(state);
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

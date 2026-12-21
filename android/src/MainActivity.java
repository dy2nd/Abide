package app.abide.vineyard;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;

public final class MainActivity extends Activity {
    private static final String HOME="https://appassets.androidplatform.net/Abide/";
    private static final ExecutorService WRITES=Executors.newSingleThreadExecutor();
    private final AtomicBoolean village=new AtomicBoolean();
    private WebView web;

    @Override protected void onCreate(Bundle state){
        super.onCreate(state);
        village.set(getIntent().getBooleanExtra("village",false));
        web=new WebView(this);
        web.setBackgroundColor(Color.rgb(252,250,246));
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        getWindow().setStatusBarColor(Color.rgb(252,250,246));
        if(android.os.Build.VERSION.SDK_INT>=35){
            getWindow().getDecorView().setOnApplyWindowInsetsListener((view,insets)->{
                Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                view.setPadding(bars.left,bars.top,bars.right,bars.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        web.setWebViewClient(new LocalOnly());
        web.addJavascriptInterface(new Bridge(),"AbideAndroid");
        setContentView(web);
        web.loadUrl(HOME);
    }

    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        if(intent.getBooleanExtra("village",false)){
            village.set(true);
            web.evaluateJavascript("if(window.openAbideVillage && AbideAndroid.openVillageOnStart()) window.openAbideVillage()",null);
        }
    }

    @Override public void onBackPressed(){
        web.evaluateJavascript("(function(){const d=[...document.querySelectorAll('dialog[open]')].pop();if(d){d.close();return true}return false})()",value->{
            if(!"true".equals(value))moveTaskToBack(true);
        });
    }

    @Override protected void onDestroy(){
        web.removeJavascriptInterface("AbideAndroid");
        web.destroy();
        super.onDestroy();
    }

    // Never navigate a bridge-enabled WebView to external or user-supplied content.
    private class LocalOnly extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request){
            Uri url=request.getUrl();
            if(request.isForMainFrame() && "https".equals(url.getScheme()) &&
               "www.biblegateway.com".equals(url.getHost())){
                try{startActivity(new Intent(Intent.ACTION_VIEW,url));}catch(ActivityNotFoundException ignored){}
            }
            return true;
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request){
            Uri uri=request.getUrl();
            String path=uri.getPath();
            if(uri.toString().startsWith(HOME) && path!=null && !path.contains("..")){
                String file=path.substring(1);
                if(file.equals("Abide/"))file+="index.html";
                String ext=file.substring(file.lastIndexOf('.')+1);
                String type=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                if(ext.equals("js"))type="text/javascript";
                if(ext.equals("woff2"))type="font/woff2";
                if(ext.equals("webmanifest"))type="application/manifest+json";
                if(ext.equals("svg"))type="image/svg+xml";
                String policy="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'";
                try{
                    return new WebResourceResponse(type==null?"application/octet-stream":type,null,200,"OK",
                        Collections.singletonMap("Content-Security-Policy",policy),getAssets().open(file));
                }catch(IOException ignored){}
            }
            return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,new ByteArrayInputStream(new byte[0]));
        }
    }

    private static Bitmap image(String value,int width,int height){
        if(value==null || value.length()>2000000)throw new IllegalArgumentException();
        byte[] raw=Base64.decode(value,Base64.DEFAULT);
        BitmapFactory.Options bounds=new BitmapFactory.Options();
        bounds.inJustDecodeBounds=true;
        BitmapFactory.decodeByteArray(raw,0,raw.length,bounds);
        if(bounds.outWidth!=width || bounds.outHeight!=height)throw new IllegalArgumentException();
        Bitmap bitmap=BitmapFactory.decodeByteArray(raw,0,raw.length);
        if(bitmap==null)throw new IllegalArgumentException();
        return bitmap;
    }

    private final class Bridge {
        @JavascriptInterface public boolean openVillageOnStart(){return village.getAndSet(false);}
        @JavascriptInterface public void publish(String square,String wide,int verses,int days){
            if(verses<0 || days<0)return;
            Context app=getApplicationContext();
            WRITES.execute(()->{
                try{
                    VillageWidget.publish(app,image(square,450,450),image(wide,800,400),verses,days);
                }catch(RuntimeException error){android.util.Log.w("Abide","Could not update widget",error);}
            });
        }
        @JavascriptInterface public void pinWidget(){
            runOnUiThread(()->{
                AppWidgetManager manager=AppWidgetManager.getInstance(MainActivity.this);
                try{
                    if(manager.isRequestPinAppWidgetSupported() &&
                       manager.requestPinAppWidget(new ComponentName(MainActivity.this,VillageWidget.class),null,null))return;
                }catch(IllegalStateException ignored){}
                Toast.makeText(MainActivity.this,"Long press your home screen, choose Widgets, then Abide.",Toast.LENGTH_LONG).show();
            });
        }
    }
}

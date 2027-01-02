package app.abide.vineyard;

import android.app.Activity;
import android.appwidget.AppWidgetManager;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.*;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.view.ViewGroup;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import javax.net.ssl.HttpsURLConnection;
import java.util.concurrent.atomic.AtomicBoolean;

// Identical storage origin, CSP, navigation rules and bridge for both modes.
final class AbideWeb {
    static final String HOME="https://appassets.androidplatform.net/Abide/";
    private static final String API="https://mkraxwlphyhlyvalxvgl.supabase.co";
    private static final String CALLBACK="app.abide.vineyard://login/callback";
    private static final String POLICY="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; "+
            "img-src 'self' blob: data:; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; "+
            "connect-src "+API+"/auth/v1/ "+API+"/rest/v1/";
    private final Context app;
    private final Activity activity;
    private final Handler main=new Handler(Looper.getMainLooper());
    final AtomicBoolean village=new AtomicBoolean();
    final WebView web;
    private volatile boolean closed;
    private volatile int latestVersion;
    private final AtomicBoolean checkingUpdate=new AtomicBoolean();
    private String updateStatus;
    private boolean pageReady;
    volatile Runnable done;

    AbideWeb(Context context){
        app=context.getApplicationContext();
        activity=context instanceof Activity?(Activity)context:null;
        web=new WebView(context);
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new LocalOnly());
        web.addJavascriptInterface(new Bridge(),"AbideAndroid");
    }

    void destroy(){
        closed=true;
        done=null;
        web.removeJavascriptInterface("AbideAndroid");
        web.stopLoading();
        if(web.getParent() instanceof ViewGroup)((ViewGroup)web.getParent()).removeView(web);
        web.destroy();
    }

    private int installedVersion(){
        try{
            return app.getPackageManager().getPackageInfo(app.getPackageName(),0).versionCode;
        }catch(PackageManager.NameNotFoundException error){
            return 0;
        }
    }

    // Settings can join the startup request. Widget refreshes never check.
    boolean checkForUpdate(){
        if(activity==null||closed)return false;
        if(!checkingUpdate.compareAndSet(false,true))return true;
        new Thread(()->{
            HttpsURLConnection connection=null;
            boolean valid=false;
            try{
                int installed=installedVersion();
                if(installed==0)return;
                URL url=new URL("https://dy2nd.github.io/Abide/android-version.txt?t="+System.currentTimeMillis());
                connection=(HttpsURLConnection)url.openConnection();
                connection.setInstanceFollowRedirects(false);
                connection.setUseCaches(false);
                connection.setRequestProperty("Cache-Control","no-cache, no-store");
                connection.setConnectTimeout(3000);
                connection.setReadTimeout(3000);
                if(connection.getResponseCode()!=200)return;
                try(InputStream input=connection.getInputStream()){
                    byte[] bytes=new byte[24];
                    int size=0;
                    while(size<bytes.length){
                        int read=input.read(bytes,size,bytes.length-size);
                        if(read<0)break;
                        size+=read;
                    }
                    if(size==bytes.length)return;
                    String text=new String(bytes,0,size,StandardCharsets.US_ASCII).trim();
                    if(!text.matches("[1-9][0-9]{0,9}"))return;
                    int version=Integer.parseInt(text);
                    if(version>installed)latestVersion=Math.max(latestVersion,version);
                    valid=true;
                }
            }catch(IOException | NumberFormatException | SecurityException ignored){
                // Keep any known update available even after an offline check.
            }finally{
                if(connection!=null)connection.disconnect();
                String status=latestVersion>0?"available":valid?"current":"error";
                main.post(()->{
                    updateStatus=status;
                    checkingUpdate.set(false);
                    signalUpdate();
                });
            }
        },"AbideUpdateCheck").start();
        return true;
    }

    private void signalUpdate(){
        if(!closed&&pageReady&&updateStatus!=null&&!checkingUpdate.get()){
            // Only internal status constants reach the packaged page.
            web.evaluateJavascript("window.abideUpdateStatus='"+updateStatus+"';"+
                "window.abideUpdateAvailable=window.abideUpdateStatus==='available';"+
                "window.dispatchEvent(new Event('abide-update'));",null);
        }
    }

    private SharedPreferences login(){
        return app.getSharedPreferences("abide-google",Context.MODE_PRIVATE);
    }

    // Never forward a caller-supplied URL or any implicit-flow tokens to the
    // bridge-enabled page. Supabase verifies the stored PKCE verifier on exchange.
    String callback(Intent intent){
        Uri uri=intent.getData();
        if(!Intent.ACTION_VIEW.equals(intent.getAction())||uri==null||
                !"app.abide.vineyard".equals(uri.getScheme())||
                !"login".equals(uri.getEncodedAuthority())||!"/callback".equals(uri.getEncodedPath()))return null;
        long started=login().getLong("started",0);
        long age=System.currentTimeMillis()-started;
        if(started==0||age<0||age>15*60_000L)return null;
        String code=uri.getQueryParameter("code");
        boolean error=uri.getQueryParameter("error")!=null||
                (uri.getFragment()!=null&&uri.getFragment().startsWith("error="));
        if(!error&&(code==null||!code.matches("[A-Za-z0-9._~-]{1,512}")||
                uri.getQueryParameters("code").size()!=1||uri.getEncodedFragment()!=null))return null;
        if(!login().edit().remove("started").commit())return null;
        return HOME+(error?"?error=oauth":"?code="+Uri.encode(code));
    }

    private static boolean googleUrl(Uri url){
        if(!url.toString().startsWith(API+"/auth/v1/authorize?")||url.getEncodedFragment()!=null)return false;
        for(String key:url.getQueryParameterNames()){
            if(url.getQueryParameters(key).size()!=1)return false;
        }
        String challenge=url.getQueryParameter("code_challenge");
        return "google".equals(url.getQueryParameter("provider"))&&
                CALLBACK.equals(url.getQueryParameter("redirect_to"))&&
                "s256".equalsIgnoreCase(url.getQueryParameter("code_challenge_method"))&&
                challenge!=null&&challenge.matches("[A-Za-z0-9_-]{43}");
    }

    // Never navigate a bridge-enabled WebView to external or user-supplied content.
    private final class LocalOnly extends WebViewClient {
        @Override public void onPageStarted(WebView view,String url,Bitmap favicon){
            pageReady=false;
        }

        @Override public void onPageFinished(WebView view,String url){
            pageReady=url.startsWith(HOME);
            signalUpdate();
        }

        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request){
            Uri url=request.getUrl();
            if(activity!=null&&request.isForMainFrame()&&"https".equals(url.getScheme())&&
                    "www.biblegateway.com".equals(url.getEncodedAuthority())){
                try{activity.startActivity(new Intent(Intent.ACTION_VIEW,url));}catch(ActivityNotFoundException ignored){}
            }
            return true;
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request){
            Uri uri=request.getUrl();
            String path=uri.getEncodedPath();
            if(!request.isForMainFrame()&&uri.toString().startsWith(API+"/")&&path!=null&&
                    (path.startsWith("/auth/v1/")||path.startsWith("/rest/v1/"))&&
                    path.matches("/[A-Za-z0-9_/-]+"))return null;
            if(uri.toString().startsWith(HOME)&&path!=null&&!path.contains("..")){
                String file=path.substring(1);
                if(file.equals("Abide/"))file+="index.html";
                String ext=file.substring(file.lastIndexOf('.')+1);
                String type=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                if(ext.equals("js"))type="text/javascript";
                if(ext.equals("woff2"))type="font/woff2";
                if(ext.equals("webmanifest"))type="application/manifest+json";
                if(ext.equals("svg"))type="image/svg+xml";
                try{
                    return new WebResourceResponse(type==null?"application/octet-stream":type,null,200,"OK",
                        Collections.singletonMap("Content-Security-Policy",POLICY),app.getAssets().open(file));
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

        @JavascriptInterface public String reminderTime(){
            return closed || activity == null ? "" : DailyReminder.current(app);
        }

        @JavascriptInterface public boolean setReminder(String time){
            return !closed && activity instanceof MainActivity &&
                    ((MainActivity) activity).setReminder(time);
        }

        @JavascriptInterface public void practiceToday(boolean done){
            if(!closed) DailyReminder.practiced(app, done);
        }

        @JavascriptInterface public int currentVersion(){return installedVersion();}
        @JavascriptInterface public boolean checkForUpdate(){return AbideWeb.this.checkForUpdate();}

        // Only the packaged foreground page can request these fixed actions.
        // Neither the share text nor the update destination comes from JavaScript.
        @JavascriptInterface public boolean shareApp(){
            Intent share=new Intent(Intent.ACTION_SEND)
                    .setType("text/plain")
                    .putExtra(Intent.EXTRA_TEXT,"https://dy2nd.github.io/Abide/");
            return launch(Intent.createChooser(share,null));
        }

        @JavascriptInterface public boolean downloadUpdate(){
            String version=latestVersion>0?Integer.toString(latestVersion):currentVersion()+"-"+System.currentTimeMillis();
            Uri apk=Uri.parse("https://dy2nd.github.io/Abide/Abide.apk?v="+version);
            return launch(new Intent(Intent.ACTION_VIEW,apk).addCategory(Intent.CATEGORY_BROWSABLE));
        }

        private boolean launch(Intent intent){
            if(activity==null||closed)return false;
            try{
                app.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                return true;
            }catch(ActivityNotFoundException | SecurityException error){
                return false;
            }
        }

        @JavascriptInterface public boolean startGoogle(String url){
            if(activity==null||closed||url==null||url.length()>4096)return false;
            Uri uri=Uri.parse(url);
            if(!googleUrl(uri))return false;
            if(!login().edit().putLong("started",System.currentTimeMillis()).commit())return false;
            try{
                app.startActivity(new Intent(Intent.ACTION_VIEW,uri)
                        .addCategory(Intent.CATEGORY_BROWSABLE).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                return true;
            }catch(ActivityNotFoundException | SecurityException error){
                login().edit().remove("started").apply();
                return false;
            }
        }

        @JavascriptInterface public boolean hasScene(int verses,int days,String scene){
            // Foreground pages always seed the widget for the current release.
            return !closed && activity==null && VillageWidget.hasSnapshot(app,verses,days,scene);
        }

        @JavascriptInterface public void publishScene(String square,String wide,int verses,int days,String scene){
            if(closed||verses<0||verses>32000||days<0||days>50000||
                    scene==null||!scene.matches("[01]{1,256}"))return;
            VillageWidget.UPDATES.execute(()->{
                if(closed&&activity==null)return;
                try{
                    VillageWidget.publish(app,image(square,450,450),image(wide,800,400),verses,days,scene);
                }catch(RuntimeException error){android.util.Log.w("Abide","Could not update widget",error);}
            });
        }

        @JavascriptInterface public void clearWidget(){
            if(closed)return;
            VillageWidget.UPDATES.execute(()->VillageWidget.clear(app));
        }

        @JavascriptInterface public void refreshDone(){
            Runnable completion=done;
            // Publish and clear run first, even if the job used a temporary page.
            if(completion!=null)VillageWidget.UPDATES.execute(()->main.post(completion));
        }

        @JavascriptInterface public void pinWidget(){
            if(activity==null||closed)return;
            activity.runOnUiThread(()->{
                AppWidgetManager manager=AppWidgetManager.getInstance(activity);
                try{
                    if(manager.isRequestPinAppWidgetSupported() &&
                       manager.requestPinAppWidget(new ComponentName(activity,VillageWidget.class),null,null))return;
                }catch(IllegalStateException ignored){}
                Toast.makeText(activity,"Long press your home screen, choose Widgets, then Abide.",Toast.LENGTH_LONG).show();
            });
        }
    }
}

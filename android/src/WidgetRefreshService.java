package app.abide.vineyard;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

/** Best-effort periodic refresh. Android chooses when connected jobs run. */
public final class WidgetRefreshService extends JobService {
    private static final int JOB=421;
    private static WidgetRefreshService running;
    private final Handler main=new Handler(Looper.getMainLooper());
    private JobParameters current;
    private AbideWeb page;
    private boolean temporary;

    private static boolean installed(Context context){
        return AppWidgetManager.getInstance(context)
                .getAppWidgetIds(new ComponentName(context,VillageWidget.class)).length>0;
    }

    static void ensureScheduled(Context context){
        try{
            schedule(context);
        }catch(RuntimeException error){
            Log.w("Abide","Widget scheduling is unavailable",error);
        }
    }

    private static void schedule(Context context){
        JobScheduler scheduler=context.getSystemService(JobScheduler.class);
        if(!installed(context)){
            scheduler.cancel(JOB);
        }else if(scheduler.getPendingJob(JOB)==null){
            JobInfo job=new JobInfo.Builder(JOB,new ComponentName(context,WidgetRefreshService.class))
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                    .setPeriodic(15*60_000L)
                    .setPersisted(true)
                    .build();
            if(scheduler.schedule(job)!=JobScheduler.RESULT_SUCCESS)
                Log.w("Abide","Widget refresh could not be scheduled");
        }
    }

    static void cancel(Context context){
        finishActive();
        context.getSystemService(JobScheduler.class).cancel(JOB);
    }

    static void finishActive(){
        if(running!=null)running.complete(false);
    }

    @Override public boolean onStartJob(JobParameters params){
        if(!installed(this)){
            getSystemService(JobScheduler.class).cancel(JOB);
            return false;
        }
        current=params;
        running=this;
        temporary=MainActivity.live==null;
        try{
            page=temporary?new AbideWeb(this):MainActivity.live;
            page.done=()->{if(current==params)complete(false);};
            main.postDelayed(()->{if(current==params)complete(true);},45_000);
            if(temporary){
                page.web.loadUrl(AbideWeb.HOME+"?widgetRefresh=1");
            }else{
                refreshLive(params);
            }
            return true;
        }catch(RuntimeException error){
            Log.w("Abide","Could not start widget refresh",error);
            release();
            return false;
        }
    }

    // The foreground page may still be waiting for its initial account request.
    // Its success and error paths both install a refresh function.
    private void refreshLive(JobParameters params){
        if(current!=params)return;
        page.web.evaluateJavascript(
                "typeof window.refreshAbideWidget==='function' ? (window.refreshAbideWidget(),true) : false",
                ready->{
                    if(current==params&&!"true".equals(ready))
                        main.postDelayed(()->refreshLive(params),1000);
                });
    }

    private void complete(boolean retry){
        JobParameters params=current;
        release();
        if(params!=null)jobFinished(params,retry);
    }

    private void release(){
        current=null;
        if(running==this)running=null;
        main.removeCallbacksAndMessages(null);
        if(page!=null){
            page.done=null;
            if(temporary)page.destroy();
            page=null;
        }
    }

    @Override public boolean onStopJob(JobParameters params){
        release();
        return true;
    }

    @Override public void onDestroy(){
        release();
        super.onDestroy();
    }
}

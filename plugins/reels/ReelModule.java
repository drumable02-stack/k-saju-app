package com.foreston.saju;

import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.media.MediaPlayer;
import android.text.TextPaint;
import android.text.StaticLayout;
import android.text.Layout;
import androidx.core.content.FileProvider;
import com.facebook.react.bridge.*;
import java.io.*;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;

public final class ReelModule extends ReactContextBaseJavaModule {
  private final ReactApplicationContext context;
  private final ExecutorService worker = Executors.newSingleThreadExecutor();
  private volatile File completed;
  ReelModule(ReactApplicationContext context) {
    super(context);
    this.context = context;
  }
  public String getName() { return "KSajuReels"; }
  private MediaPlayer preview;

  private void stopPreview() {
    if (preview != null) preview.release();
    preview = null;
  }

  @Override public void invalidate() {
    context.runOnUiQueueThread(this::stopPreview);
    worker.shutdownNow();
    super.invalidate();
  }

  @ReactMethod public void preview(boolean play) {
    context.runOnUiQueueThread(() -> {
      stopPreview();
      if (!play) return;
      try {
        preview = MediaPlayer.create(context, ReelMusic.resource(context));
        if (preview == null) throw new IOException("Missing preview audio");
        preview.setOnCompletionListener(player -> { if (player == preview) stopPreview(); });
        preview.start();
      } catch (Exception error) {
        android.util.Log.w("KSajuReels", "Cannot preview BGM", error);
        stopPreview();
      }
    });
  }

  private Bitmap image(String uri) throws IOException {
    Bitmap result;
    if (uri.startsWith("file:")) {
      try (InputStream in = context.getContentResolver().openInputStream(Uri.parse(uri))) {
        result = BitmapFactory.decodeStream(in);
      }
    } else {
      int id = context.getResources().getIdentifier(uri, "drawable", context.getPackageName());
      BitmapFactory.Options options = new BitmapFactory.Options();
      options.inScaled = false;
      result = BitmapFactory.decodeResource(context.getResources(), id, options);
    }
    if (result == null) throw new IOException("Unreadable reel asset");
    return result;
  }

  @ReactMethod public void supported(Promise result) {
    try { result.resolve(ReelEncoder.encoderName()!=null); }
    catch(Exception e) { result.resolve(false); }
  }

  @ReactMethod public void render(ReadableMap input, Promise result) {
    worker.execute(() -> {
      File dir = new File(context.getCacheDir(), "reels");
      File clip = new File(dir, UUID.randomUUID()+".mp4");
      try {
        dir.mkdirs();
        File[] files = dir.listFiles();
        if (files != null) for (File f:files)
          if (System.currentTimeMillis()-f.lastModified()>86400000L) f.delete();
        Story story = new Story(input);
        try { ReelEncoder.encode(clip, story::draw); }
        finally { story.release(); }
        ReelEncoder.verify(clip, false);
        if (input.getBoolean("bgm")) clip = ReelMusic.attach(context, clip);
        completed = clip;
        result.resolve(clip.getName());
      } catch (Exception e) {
        clip.delete();
        result.reject("REEL", e);
      }
    });
  }

  @ReactMethod public void share(String token, String target, String caption, Promise result) {
    File file = completed;
    if (file == null || !file.exists() || !file.getName().equals(token)) {
      result.reject("MISSING","Generate a reel first"); return;
    }
    context.runOnUiQueueThread(() -> {
      try {
        Uri uri = FileProvider.getUriForFile(context,context.getPackageName()+".reels",file);
        Intent send = new Intent(Intent.ACTION_SEND).setType("video/mp4")
          .putExtra(Intent.EXTRA_STREAM, uri).putExtra(Intent.EXTRA_TEXT, caption)
          .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        send.setClipData(ClipData.newUri(context.getContentResolver(),"K-Saju",uri));
        ClipboardManager clipboard = (ClipboardManager)context.getSystemService(Context.CLIPBOARD_SERVICE);
        clipboard.setPrimaryClip(ClipData.newPlainText("K-Saju",caption));
        String[] packages = target.equals("TikTok") ? new String[]{"com.zhiliaoapp.musically","com.ss.android.ugc.trill"} :
          target.equals("Instagram") ? new String[]{"com.instagram.android"} :
          target.equals("Shorts") ? new String[]{"com.google.android.youtube"} : new String[0];
        for (String pkg : packages) {
          try {
            context.startActivity(new Intent(send).setPackage(pkg).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            result.resolve(true); return;
          } catch (ActivityNotFoundException ignored) {}
        }
        context.startActivity(Intent.createChooser(send,"K-Saju").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        result.resolve(true);
      } catch(Exception e) {result.reject("SHARE",e);}
    });
  }

  private final class Story {
    final Bitmap sage, portrait, partner;
    final String intro, trait, title, dna, hook;
    final String[] labels=new String[5], points=new String[3];
    final float[] ratios=new float[5];
    final int weak, accent;
    final int[] colors={0xff5ed3a7,0xffff8577,0xffefc572,0xffbccde1,0xff6ca9ff};
    final Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG);
    Story(ReadableMap data) throws IOException {
      sage=image(data.getString("sage"));
      portrait=image(data.getString("portrait"));
      partner=data.isNull("partner")?null:image(data.getString("partner"));
      intro=data.getString("intro"); trait=data.getString("trait");
      title=data.getString("title"); dna=data.getString("dna"); hook=data.getString("hook");
      weak=data.getInt("weak");
      accent=new int[]{0xffb6d9ff,0xffffd275,0xff82efc9}[data.getInt("frame")];
      for(int i=0;i<5;i++){
        labels[i]=data.getArray("labels").getString(i);
        ratios[i]=(float)data.getArray("ratios").getDouble(i);
      }
      for(int i=0;i<3;i++) points[i]=data.getArray("points").getString(i);
    }
    void release(){
      sage.recycle();portrait.recycle();if(partner!=null)partner.recycle();
    }
    void text(Canvas c,String str,int y,int maxHeight,int size,int color){
      TextPaint p=new TextPaint(Paint.ANTI_ALIAS_FLAG);
      p.setColor(color);p.setTypeface(Typeface.create("sans-serif-medium",Typeface.NORMAL));
      StaticLayout layout;
      do {
        p.setTextSize(size--);
        layout=StaticLayout.Builder.obtain(str,0,str.length(),p,598)
          .setAlignment(Layout.Alignment.ALIGN_CENTER).setIncludePad(false).build();
      } while(layout.getHeight()>maxHeight && size>=15);
      c.save();c.translate(61,y+(maxHeight-layout.getHeight())/2f);layout.draw(c);c.restore();
    }
    void photo(Canvas c,Bitmap b,int cx,int top,int width){
      RectF dst=new RectF(cx-width/2f,top,cx+width/2f,top+width*4/3f);
      Path path=new Path();path.addRoundRect(dst,32,32,Path.Direction.CW);
      c.save();c.clipPath(path);c.drawBitmap(b,null,dst,paint);c.restore();
      paint.setStyle(Paint.Style.STROKE);paint.setStrokeWidth(4);paint.setColor(accent);
      c.drawRoundRect(dst,32,32,paint);paint.setStyle(Paint.Style.FILL);
    }
    void draw(Canvas c,int ms){
      int scene=ReelTimeline.scene(ms);
      c.drawBitmap(sage,null,new Rect(0,0,720,1280),paint);
      c.drawColor(scene==1?0xd810192e:0x3310192e);
      paint.setColor(0xed10192e);
      if(scene!=1)c.drawRoundRect(32,scene==2?576:770,688,1140,40,40,paint);
      if(scene==0){
        photo(c,portrait,360,383,286+ms/220);
        text(c,intro,797,154,52,Color.WHITE); text(c,trait,959,123,38,accent);
      }else if(scene==1){
        text(c,dna,140,112,51,accent);
        for(int i=0;i<5;i++){
          int y=290+141*i;
          text(c,(weak==i?"✦  ":"")+labels[i]+"  "+Math.round(ratios[i]*100)+"%",y,74,34,weak==i?accent:Color.WHITE);
          paint.setColor(0xff384459);c.drawRoundRect(79,y+79,641,y+103,12,12,paint);
          float t=Math.max(0f,Math.min(1f,(ms-3500-i*140)/1350f));
          paint.setColor(colors[i]);c.drawRoundRect(79,y+79,79+562*ratios[i]*t*(2-t),y+103,12,12,paint);
        }
      }else if(scene==2){
        photo(c,portrait,partner==null?360:222,205,258);
        if(partner!=null)photo(c,partner,498,205,258);
        text(c,title,592,89,39,accent);
        for(int i=0;i<3;i++)text(c,points[i],690+i*139,123,33,Color.WHITE);
      }else{
        text(c,hook,816,244,49,accent);
      }
      paint.setStyle(Paint.Style.STROKE);paint.setStrokeWidth(6);paint.setColor(accent);
      c.drawRoundRect(16,16,704,1264,45,45,paint);paint.setStyle(Paint.Style.FILL);
      text(c,"✦   K-Saju",76,62,35,accent);
      paint.setColor(accent);c.drawRoundRect(70,1172,70+580f*ms/15000,1178,3,3,paint);
    }
  }
}

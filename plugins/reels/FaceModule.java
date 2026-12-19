package com.foreston.saju;

import android.graphics.*;
import android.util.Base64;
import com.facebook.react.bridge.*;
import com.google.android.gms.tasks.Tasks;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.face.*;
import java.util.List;
import java.util.concurrent.*;

// Only the contours needed for the current view cross the bridge.
public final class FaceModule extends ReactContextBaseJavaModule {
  private final ExecutorService worker = Executors.newSingleThreadExecutor();
  FaceModule(ReactApplicationContext context) { super(context); }
  @Override public String getName() { return "KSajuFace"; }
  @Override public void invalidate() { worker.shutdown(); super.invalidate(); }

  @ReactMethod public void detect(String jpeg, Promise result) {
    worker.execute(() -> {
      Bitmap image = null;
      FaceDetector detector = null;
      try {
        if (jpeg.length() > 1600000) throw new IllegalArgumentException();
        byte[] bytes = Base64.decode(jpeg, Base64.DEFAULT);
        BitmapFactory.Options opts = new BitmapFactory.Options();
        opts.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(bytes, 0, bytes.length, opts);
        if (opts.outWidth > 1280 || opts.outHeight > 1280 || Math.min(opts.outWidth,opts.outHeight)<200)
          throw new IllegalArgumentException();
        image = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
        detector = FaceDetection.getClient(new FaceDetectorOptions.Builder()
          .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_ACCURATE)
          .setContourMode(FaceDetectorOptions.CONTOUR_MODE_ALL)
          .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_ALL)
          .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_ALL).build());
        List<Face> faces = Tasks.await(detector.process(InputImage.fromBitmap(image,0)));
        if (faces.size()!=1) throw new IllegalArgumentException();
        Face face=faces.get(0);
        Rect bounds=face.getBoundingBox();
        if (bounds.width()<200 || Math.abs(face.getHeadEulerAngleY())>14 ||
            Math.abs(face.getHeadEulerAngleZ())>10 || Math.abs(face.getHeadEulerAngleX())>16)
          throw new IllegalArgumentException();
        double light=0;
        int count=0;
        for (int y=Math.max(0,bounds.top); y<Math.min(bounds.bottom,image.getHeight());y+=6)
          for(int x=Math.max(0,bounds.left); x<Math.min(bounds.right,image.getWidth());x+=6) {
            int rgb=image.getPixel(x,y);
            light+=.299*Color.red(rgb)+.587*Color.green(rgb)+.114*Color.blue(rgb);
            count++;
          }
        if (count==0 || light/count<35) throw new IllegalArgumentException();
        WritableMap data=Arguments.createMap();
        data.putInt("width",image.getWidth());
        data.putInt("height",image.getHeight());
        contour(data,face,"outline",FaceContour.FACE);
        contour(data,face,"browL",FaceContour.LEFT_EYEBROW_TOP);
        contour(data,face,"browR",FaceContour.RIGHT_EYEBROW_TOP);
        contour(data,face,"eyeL",FaceContour.LEFT_EYE);
        contour(data,face,"eyeR",FaceContour.RIGHT_EYE);
        contour(data,face,"nose",FaceContour.NOSE_BOTTOM);
        contour(data,face,"bridge",FaceContour.NOSE_BRIDGE);
        contour(data,face,"mouth",FaceContour.UPPER_LIP_TOP);
        Float smile=face.getSmilingProbability();
        if(smile!=null) data.putDouble("smile",smile);
        result.resolve(data);
      } catch (Exception e) {
        result.reject("RETAKE","Use a well-lit front-facing portrait.");
      } finally {
        if(detector!=null) detector.close();
        if(image!=null) image.recycle();
      }
    });
  }
  private static void contour(WritableMap out, Face face,String name,int type) {
    FaceContour contour=face.getContour(type);
    if(contour==null || contour.getPoints().isEmpty()) throw new IllegalArgumentException();
    WritableArray points=Arguments.createArray();
    for(PointF p:contour.getPoints()){
      WritableArray pair=Arguments.createArray();
      pair.pushDouble(p.x);
      pair.pushDouble(p.y);
      points.pushArray(pair);
    }
    out.putArray(name,points);
  }
}

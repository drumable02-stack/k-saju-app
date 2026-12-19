package com.foreston.saju;
import static com.foreston.saju.ReelTimeline.*;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.media.Image;
import android.media.MediaExtractor;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaCodecList;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.os.SystemClock;
import java.io.File;
import java.io.IOException;
import java.nio.ByteBuffer;

final class ReelEncoder {
  interface Frame { void draw(Canvas canvas,int ms); }

  // Flexible YUV can have padded rows and interleaved U/V planes on mobile devices.
  private static void write(Image.Plane plane,byte[] src,int width,int height) {
    ByteBuffer out=plane.getBuffer();
    int start=out.position(), step=plane.getPixelStride();
    for(int row=0;row<height;row++){
      int offset=start+row*plane.getRowStride();
      if(step==1) {out.position(offset);out.put(src,row*width,width);}
      else for(int col=0;col<width;col++)out.put(offset+col*step,src[row*width+col]);
    }
  }
  private static void convert(int[] rgb,byte[] y,byte[] u,byte[] v){
    int j=0;
    for(int i=0;i<rgb.length;i++){
      int pixel=rgb[i],r=(pixel>>16)&255,g=(pixel>>8)&255,b=pixel&255;
      y[i]=(byte)(((66*r+129*g+25*b+128)>>8)+16);
      if((i&1)==0 && ((i/W)&1)==0){
        u[j]=(byte)(((-38*r-74*g+112*b+128)>>8)+128);
        v[j++]=(byte)(((112*r-94*g-18*b+128)>>8)+128);
      }
    }
  }
  static void verify(File file, boolean music) throws IOException {
    MediaExtractor extractor = new MediaExtractor();
    try {
      extractor.setDataSource(file.getAbsolutePath());
      if (extractor.getTrackCount()!=(music ? 2 : 1)) throw new IOException("Unexpected reel tracks");
      if (music) {
        MediaFormat audio = extractor.getTrackFormat(1);
        if (!"audio/mp4a-latm".equals(audio.getString(MediaFormat.KEY_MIME))
            || Math.abs(audio.getLong(MediaFormat.KEY_DURATION)-timestampUs(FRAMES)) > 30000)
          throw new IOException("Invalid BGM");
        extractor.selectTrack(1);
        if (extractor.getSampleTime() < 0) throw new IOException("Empty BGM");
      }
      MediaFormat track=extractor.getTrackFormat(0);
      if (!"video/avc".equals(track.getString(MediaFormat.KEY_MIME))
          || track.getInteger(MediaFormat.KEY_WIDTH)!=W
          || track.getInteger(MediaFormat.KEY_HEIGHT)!=H
          || Math.abs(track.getLong(MediaFormat.KEY_DURATION)-15000000L)>1000000L/FPS)
        throw new IOException("Invalid reel format or duration");
    } finally { extractor.release(); }
  }

  private static MediaFormat format() {
    MediaFormat fmt=MediaFormat.createVideoFormat("video/avc",W,H);
    fmt.setInteger(MediaFormat.KEY_COLOR_FORMAT,MediaCodecInfo.CodecCapabilities.COLOR_FormatYUV420Flexible);
    fmt.setInteger(MediaFormat.KEY_BIT_RATE,4000000);
    fmt.setInteger(MediaFormat.KEY_FRAME_RATE,FPS);
    fmt.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL,1);
    return fmt;
  }

  static String encoderName() {
    return new MediaCodecList(MediaCodecList.REGULAR_CODECS).findEncoderForFormat(format());
  }

  static void encode(File file, Frame painter) throws IOException {
    MediaFormat fmt=format();
    String name=encoderName();
    if(name==null)throw new IOException("No suitable H.264 encoder");
    MediaCodec codec=MediaCodec.createByCodecName(name);
    MediaMuxer mux=null;
    Bitmap frame=Bitmap.createBitmap(W,H,Bitmap.Config.ARGB_8888);
    try {
      codec.configure(fmt,null,null,MediaCodec.CONFIGURE_FLAG_ENCODE);
      codec.start();
      mux=new MediaMuxer(file.getAbsolutePath(),MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
      Canvas canvas=new Canvas(frame);
      int[] rgb=new int[W*H];
      byte[] y=new byte[W*H],u=new byte[W*H/4],v=new byte[W*H/4];
      MediaCodec.BufferInfo info=new MediaCodec.BufferInfo();
      long deadline=SystemClock.elapsedRealtime()+120000;
      int index=0,track=-1,written=0;
      while(true){
        if(Thread.currentThread().isInterrupted()||SystemClock.elapsedRealtime()>deadline)
          throw new IOException("Encoder timeout");
        int in=index<=FRAMES?codec.dequeueInputBuffer(10000):-1;
        if(in>=0){
          long pts=timestampUs(index);
          if(index==FRAMES)codec.queueInputBuffer(in,0,0,pts,MediaCodec.BUFFER_FLAG_END_OF_STREAM);
          else {
            painter.draw(canvas,index*1000/FPS);
            frame.getPixels(rgb,0,W,0,0,W,H);
            convert(rgb,y,u,v);
            Image image=codec.getInputImage(in);
            if(image==null)throw new IOException("YUV input unavailable");
            Image.Plane[] planes=image.getPlanes();
            write(planes[0],y,W,H);write(planes[1],u,W/2,H/2);write(planes[2],v,W/2,H/2);
            codec.queueInputBuffer(in,0,W*H*3/2,pts,0);
          }
          index++;
        }
        int out=codec.dequeueOutputBuffer(info,index>FRAMES?10000:0);
        if(out==MediaCodec.INFO_OUTPUT_FORMAT_CHANGED){
          track=mux.addTrack(codec.getOutputFormat());
          mux.start();
        } else if(out>=0){
          if(info.size>0&&(info.flags&MediaCodec.BUFFER_FLAG_CODEC_CONFIG)==0){
            mux.writeSampleData(track,codec.getOutputBuffer(out),info);
            written++;
          }
          codec.releaseOutputBuffer(out,false);
          if((info.flags&MediaCodec.BUFFER_FLAG_END_OF_STREAM)!=0)break;
        }
      }
      if(written!=FRAMES)throw new IOException("Incomplete reel");
      mux.stop();
    } finally {
      frame.recycle();
      codec.release();
      if(mux!=null)mux.release();
    }
  }
}

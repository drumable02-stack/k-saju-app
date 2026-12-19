package com.foreston.saju;

import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.media.MediaMuxer;
import android.util.Log;
import java.io.File;
import java.io.IOException;
import java.nio.ByteBuffer;

final class ReelMusic {
  private static final long END = ReelTimeline.timestampUs(ReelTimeline.FRAMES);

  static int resource(Context context) {
    return context.getResources().getIdentifier("reel_bgm", "raw", context.getPackageName());
  }

  // Keep the verified video until both tracks have been finalized and checked.
  static File attach(Context context, File silent) {
    File output = new File(silent.getParentFile(), "music-" + silent.getName());
    try {
      mux(context, silent, output);
      ReelEncoder.verify(output, true);
    } catch (Exception error) {
      Log.w("KSajuReels", "BGM unavailable; keeping silent reel", error);
      output.delete();
      return silent;
    }
    silent.delete();
    return output;
  }

  private static MediaFormat select(MediaExtractor source, String mime) throws IOException {
    for (int i = 0; i < source.getTrackCount(); i++) {
      MediaFormat format = source.getTrackFormat(i);
      if (mime.equals(format.getString(MediaFormat.KEY_MIME))) {
        source.selectTrack(i);
        // Skip negative AAC encoder priming timestamps without shifting the music.
        while (source.getSampleTrackIndex() >= 0 && source.getSampleTime() < 0)
          if (!source.advance()) break;
        if (source.getSampleTime() < 0) break;
        return format;
      }
    }
    throw new IOException("Missing samples for " + mime);
  }

  private static void mux(Context context, File input, File output) throws IOException {
    MediaExtractor video = new MediaExtractor();
    MediaExtractor audio = new MediaExtractor();
    try (AssetFileDescriptor fd = context.getResources().openRawResourceFd(resource(context))) {
      video.setDataSource(input.getPath());
      audio.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength());
      MediaFormat avc = select(video, "video/avc");
      MediaFormat aac = select(audio, "audio/mp4a-latm");
      MediaMuxer muxer = new MediaMuxer(output.getPath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
      try {
        int v = muxer.addTrack(avc);
        int a = muxer.addTrack(aac);
        muxer.start();
        long vStart = video.getSampleTime(), aStart = audio.getSampleTime();
        ByteBuffer data = ByteBuffer.allocateDirect(2 * 1024 * 1024);
        MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
        while (true) {
          long vt = time(video, vStart), at = time(audio, aStart);
          long pts = Math.min(vt, at);
          if (pts >= END) break;
          MediaExtractor source = vt <= at ? video : audio;
          data.clear();
          int size = source.readSampleData(data, 0);
          if (size <= 0) throw new IOException("Unreadable sample");
          int flags = (source.getSampleFlags() & MediaExtractor.SAMPLE_FLAG_SYNC) != 0
              ? MediaCodec.BUFFER_FLAG_KEY_FRAME : 0;
          info.set(0, size, pts, flags);
          muxer.writeSampleData(source == video ? v : a, data, info);
          source.advance();
        }
        // Explicit final sample duration, including the partial AAC frame.
        info.set(0, 0, END, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
        muxer.writeSampleData(v, data, info);
        muxer.writeSampleData(a, data, info);
        muxer.stop();
      } finally { muxer.release(); }
    } finally {
      video.release();
      audio.release();
    }
  }

  private static long time(MediaExtractor source, long start) {
    long pts = source.getSampleTime();
    return pts < 0 ? END : pts - start;
  }
}

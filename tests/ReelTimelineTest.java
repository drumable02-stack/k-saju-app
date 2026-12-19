package com.foreston.saju;

import static com.foreston.saju.ReelTimeline.*;
import java.util.Arrays;

public final class ReelTimelineTest {
  public static void main(String[] args) {
    int[] scenes = new int[4];
    for(int i=0;i<FRAMES;i++){
      scenes[scene((int)(timestampUs(i)/1000))]++;
      if(timestampUs(i+1)<=timestampUs(i)) throw new AssertionError();
    }
    if(!Arrays.equals(scenes,new int[]{42,48,48,42}) ||
       timestampUs(FRAMES)!=15000000L || W!=720 || H!=1280)
      throw new AssertionError(Arrays.toString(scenes));
    System.out.println("720x1280, 15s: "+Arrays.toString(scenes));
  }
}

package com.foreston.saju;

final class ReelTimeline {
  static final int W = 720, H = 1280, FPS = 12, FRAMES = 15 * FPS;

  static int scene(int ms) {
    return ms < 3500 ? 0 : ms < 7500 ? 1 : ms < 11500 ? 2 : 3;
  }

  static long timestampUs(int index) {
    return index * 1000000L / FPS;
  }
}

let ctx: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
  }
  // Don't resume here — browser autoplay policy requires user gesture.
  // resume() is called in play() which IS triggered by user click.
  return ctx;
}

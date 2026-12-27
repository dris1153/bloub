type FrameListener = (ms: number) => void;

// All avatars share the display's frame loop and keep their own playback clocks.
const listeners = new Set<FrameListener>();
let request: number;

function tick(ms: number) {
  request = requestAnimationFrame(tick);

  for (const listener of Array.from(listeners)) {
    try {
      // Skip anyone unsubscribed by an earlier listener.
      if (listeners.has(listener)) {
        listener(ms);
      }
    } catch (error) {
      reportError(error);
    }
  }
}

function subscribeFrames(listener: FrameListener): () => void {
  if (listeners.size === 0) {
    request = requestAnimationFrame(tick);
  }
  listeners.add(listener);

  function unsubscribe() {
    if (listeners.delete(listener) && listeners.size === 0) {
      cancelAnimationFrame(request);
    }
  }

  return unsubscribe;
}

export { subscribeFrames };

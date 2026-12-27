import { VIEW_EXTENT } from "../constants.js";
import type { Point } from "../geometry/silhouette.js";

/** Scales pointer offsets from the center to ±SENSITIVITY / 2 at the canvas edges. */
const SENSITIVITY = 1.7;

interface Position extends Point {
  pressed: boolean;
}

/** Read layout once for gaze and contact, which use different coordinate scales. */
function trackPointer(canvas: HTMLCanvasElement) {
  let tracking: AbortController | undefined;
  let contactEnabled = false;
  let gaze: Point | null = null;
  let position: Position | null = null;
  let tap: Position | null = null;

  function updatePosition(event: PointerEvent) {
    const x = event.clientX;
    const y = event.clientY;
    const touch = event.pointerType === "touch";
    if (!touch && (event.type === "pointerenter" || event.type === "pointermove")) {
      gaze = { x, y };
    }
    if (!contactEnabled || !event.isPrimary) {
      return;
    }

    const pressed = (event.buttons & 1) !== 0;
    position = touch && !pressed ? null : { x, y, pressed };
    // Keep short clicks between animation frames.
    if (event.type === "pointerdown") {
      tap = position;
    }
  }

  function onLeave(event: PointerEvent) {
    if (event.pointerType !== "touch") {
      gaze = null;
    }
    if (event.isPrimary) {
      position = null;
      if (event.type === "pointercancel") {
        tap = null;
      }
    }
  }

  function start(contact: boolean) {
    contactEnabled = contact;
    if (!contact) {
      position = null;
      tap = null;
    }
    if (tracking) {
      return;
    }

    tracking = new AbortController();
    const { signal } = tracking;
    for (const event of ["pointerenter", "pointermove", "pointerdown", "pointerup"] as const) {
      canvas.addEventListener(event, updatePosition, { signal });
    }
    canvas.addEventListener("pointerleave", onLeave, { signal });
    canvas.addEventListener("pointercancel", onLeave, { signal });
  }

  function stop() {
    tracking?.abort();
    tracking = undefined;
    position = null;
    tap = null;
    gaze = null;
  }

  function read(follow: boolean) {
    const target = follow ? gaze : null;
    const point = position?.pressed ? position : (tap ?? position);
    tap = null;
    if (!target && !point) {
      return null;
    }
    const { left, top, right, bottom, width, height } = canvas.getBoundingClientRect();

    function inside({ x, y }: Point) {
      return x >= left && x < right && y >= top && y < bottom;
    }
    const scale = VIEW_EXTENT / Math.min(width, height);
    return {
      gaze:
        target && inside(target)
          ? {
              x: ((target.x - left) / width - 0.5) * SENSITIVITY,
              y: ((target.y - top) / height - 0.5) * SENSITIVITY,
            }
          : null,
      contact:
        point && inside(point)
          ? {
              x: (point.x - left - width / 2) * scale,
              y: (point.y - top - height / 2) * scale,
              pressed: point.pressed,
            }
          : null,
    };
  }

  return { start, stop, read };
}

export { trackPointer };

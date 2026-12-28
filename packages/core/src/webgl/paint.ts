import { EDGE_MARGIN_PIXELS } from "../constants.js";
import type { Frame, Rgb } from "../drawing.js";
import type { Primitives } from "./primitives.js";
import { createProgram } from "./program.js";
import type { Program } from "./program.js";
import { bodyFragment } from "./shaders/body.frag.js";
import { quadVertex } from "./shaders/quad.vert.js";

/** Multiplier on the largest sampled radius to avoid clipping the body. */
const BODY_BOUNDS_SCALE = 1.125;

/** A mismatched uniform setter leaves the previous draw's color in the program. */
function checkColor(color: Rgb) {
  if (!Array.isArray(color) || color.length !== 3) {
    throw new TypeError("Expected an RGB triple");
  }
  for (const channel of color) {
    if (!Number.isFinite(channel) || channel < 0 || channel > 1) {
      throw new RangeError("Expected RGB channels between 0 and 1");
    }
  }
}

/** Helpers draw only the requested part of the current frame, in body space. */
interface Paint {
  body(color: Rgb): void;
  eyes(color: Rgb): void;
}

function createPainter(gl: WebGL2RenderingContext, primitives: Primitives) {
  let program: Program | undefined;
  const { place, path, drawPath } = primitives;

  function prepare(frame: Frame, pixel: number, bind?: () => void): Paint {
    const {
      transform,
      eyes,
      body: { radii },
    } = frame;
    const margin = (EDGE_MARGIN_PIXELS * pixel) / Math.min(transform.scaleX, transform.scaleY);

    function unbind() {
      if (bind) {
        gl.bindVertexArray(null);
      }
    }
    return {
      body(color) {
        checkColor(color);
        bind?.();
        program ??= createProgram(gl, quadVertex, bodyFragment);
        const body = program;
        const reach = Math.max(...radii) * BODY_BOUNDS_SCALE + margin;
        place(body, transform, pixel);
        body.set("bounds", 0, 0, reach, reach);
        body.setArray("radii", radii, 4);
        body.set("ink", ...color);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        unbind();
      },
      eyes(color) {
        checkColor(color);
        if (eyes.length) {
          bind?.();
          place(path, transform, pixel);
          for (const eye of eyes) {
            drawPath(eye.points, color, margin);
          }
          unbind();
        }
      },
    };
  }
  return { prepare, dispose: () => program?.dispose() };
}

export { createPainter };
export type { Paint };

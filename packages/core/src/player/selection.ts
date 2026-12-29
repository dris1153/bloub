import type { Frame } from "../drawing.js";
import type { MaterialError, MaterialValue } from "../materials/custom.js";
import { DEFAULT_MATERIAL, loadMaterial, usesContact } from "../materials/index.js";
import type { DeviceConnection } from "../webgl/device.js";
import { SurfaceInitError } from "../webgl/surface.js";
import type { Contact, SurfaceFactory, SurfaceInput } from "../webgl/surface.js";
import type { Scene } from "./options.js";

/** Loaded code and settings survive loss of the WebGL context. */
interface Choice {
  readonly settings: MaterialValue;
  readonly create: SurfaceFactory;
  readonly onCleanupError: SurfaceInput["onCleanupError"];
}

interface SelectionListener {
  readonly destroyed: boolean;
  refresh(): void;
  report(error: MaterialError): void;
}

function createSelection(device: DeviceConnection, listener: SelectionListener) {
  let requested: MaterialValue | undefined;
  let current: Choice | undefined;
  let pending: { settings: MaterialValue } | Choice | undefined;

  function selected() {
    return pending && "create" in pending ? pending : current;
  }

  function error(material: MaterialValue, phase: MaterialError["phase"], cause: unknown) {
    listener.report({ material, phase, cause });
  }

  /** Keep a working fallback across restores. Retry an empty selection even if the request is unchanged. */
  function select(settings: MaterialValue, restart = false) {
    if (restart) {
      device.renew();
    } else if (requested === settings && (current || pending)) {
      return;
    }
    requested = settings;
    load(settings);
  }

  function load(settings: MaterialValue) {
    if (pending?.settings === settings) {
      return;
    }
    if (current?.settings === settings) {
      pending = undefined;
      return;
    }

    function loaded(create: SurfaceFactory) {
      pending = {
        create,
        settings,
        onCleanupError: (phase, cause) => error(settings, phase, cause),
      };
    }

    const factory = loadMaterial(settings);
    if (typeof factory === "function") {
      loaded(factory);
      return;
    }

    const request = { settings };
    pending = request;
    void factory.then(
      (create) => {
        if (pending === request && !listener.destroyed) {
          loaded(create);
          listener.refresh();
        }
      },
      (cause) => {
        if (pending !== request || listener.destroyed) {
          return;
        }
        pending = undefined;
        error(settings, "load", cause);
        if (!current) {
          load(DEFAULT_MATERIAL);
          listener.refresh();
        }
      },
    );
  }

  /** Only a presented frame can replace the last successful choice. */
  function draw(frame: Frame, scene: Scene, clock: number, contact: Contact | null) {
    while (!listener.destroyed) {
      const choice = selected();
      if (!choice) {
        return "loading";
      }
      const { settings } = choice;
      try {
        const presented = device.draw(frame, scene.colors, {
          ...choice,
          clock,
          state: scene.targetState,
          size: scene.size,
          still: scene.paused,
          contact: usesContact(settings) ? contact : null,
        });
        if (!presented) {
          return "lost";
        }
        if (choice === pending) {
          current = choice;
          pending = undefined;
        }
        return "ready";
      } catch (cause) {
        if (cause instanceof SurfaceInitError) {
          error(settings, "create", cause.cause);
        } else {
          error(settings, "draw", cause);
        }
        if (choice === pending) {
          pending = undefined;
        } else {
          current = undefined;
          device.release();
        }
        if (!current && !pending && !listener.destroyed) {
          if (settings === DEFAULT_MATERIAL) {
            throw cause;
          }
          load(DEFAULT_MATERIAL);
        }
      }
    }
  }

  return {
    get drawable() {
      return selected() !== undefined;
    },
    get contactMaterial() {
      const settings = selected()?.settings;
      return settings && usesContact(settings) ? settings : undefined;
    },
    select,
    draw,
  };
}

export { createSelection };

// Native ESM has no development flag. Use it only when the host supplies one.
const dev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV;
const warned = new Set<string>();

/** Print each message once during development. */
function warn(message: string) {
  if (dev && !warned.has(message)) {
    warned.add(message);
    console.warn(`[Bloub] ${message}`);
  }
}

export { warn };

/** Keeps the demo workspace in localStorage between visits. Fails silently when storage is unavailable. */
const KEY = 'resolveai.workspace.v1';
let enabled = true;
export const setPersistence = (on) => { enabled = on; };
export function load() { if (!enabled) return null; try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
export function save(data) { if (!enabled) return; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private mode or full */ } }
export function clear() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }

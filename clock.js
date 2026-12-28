/** Demo clock. Starts on Tue 17 Nov 2026, 10:42 CET and runs in real time, so countdowns move but data stays reproducible. */
export const EPOCH = Date.UTC(2026, 10, 17, 9, 42, 0);
export const MIN = 60000, HOUR = 3600000, DAY = 86400000;
let base = EPOCH, started = Date.now();
export const now = () => base + (Date.now() - started);
export const setClock = (t) => { base = t; started = Date.now(); };
export const ago = (min) => EPOCH - min * MIN;

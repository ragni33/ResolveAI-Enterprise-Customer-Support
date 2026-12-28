/** Seasonal-naive forecast with a linear trend: weekday average × trend, with a band from past residuals. */
export function forecast(series, horizon = 14) {
  const n = series.length; if (n < 21) return { points: [], method: 'Not enough data' };
  const mean = series.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sxx = 0; series.forEach((y, x) => { sxy += (x - (n - 1) / 2) * (y - mean); sxx += (x - (n - 1) / 2) ** 2; });
  const slope = sxy / sxx, at = (x) => mean + slope * (x - (n - 1) / 2);
  const sums = Array(7).fill(0), cnt = Array(7).fill(0);
  series.forEach((y, x) => { sums[x % 7] += y / at(x); cnt[x % 7]++; });
  const season = sums.map((s, i) => s / cnt[i]);
  const resid = series.map((y, x) => y - at(x) * season[x % 7]);
  const sd = Math.sqrt(resid.reduce((a, r) => a + r * r, 0) / n);
  return { sd, slope, points: Array.from({ length: horizon }, (_, k) => { const x = n + k, y = at(x) * season[x % 7], w = 1.28 * sd * Math.sqrt(1 + k / 28); return { y, lo: Math.max(0, y - w), hi: y + w }; }) };
}

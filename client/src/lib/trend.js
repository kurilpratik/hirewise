const DAY = 24 * 60 * 60 * 1000;

/**
 * Running totals at the end of each of the last `weeks` weeks.
 *
 * `items` are records with a creation date (`createdAt` by default). Point i is
 * how many of them existed at the end of week i, so the last point equals the
 * current total and the line shows how the stat grew.
 *
 * Returns [{ end: Date, value: number }], oldest first.
 */
export function weeklyTotals(items, { weeks = 12, now = new Date(), key = "createdAt" } = {}) {
  const times = items
    .map((it) => new Date(it?.[key]).getTime())
    .filter((t) => Number.isFinite(t))
    .sort((a, b) => a - b);

  const points = [];
  let i = 0;
  for (let w = weeks - 1; w >= 0; w--) {
    const end = now.getTime() - w * 7 * DAY;
    while (i < times.length && times[i] <= end) i++;
    points.push({ end: new Date(end), value: i });
  }
  return points;
}

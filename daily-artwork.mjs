const dayInMilliseconds = 86_400_000;
const firstDay = Date.UTC(2026, 11, 8);
const riyadhDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Riyadh', calendar: 'gregory', numberingSystem: 'latn',
  year: 'numeric', month: 'numeric', day: 'numeric',
});

export const dailyArtworkPaths = Array.from({ length: 10 }, (_, index) =>
  `/artwork/day-${String(index + 1).padStart(2, '0')}.webp`);

export function dailyArtworkPath(date = new Date()) {
  const { year, month, day } = Object.fromEntries(riyadhDate.formatToParts(date)
    .map(({ type, value }) => [type, value]));
  const dayNumber = (Date.UTC(Number(year), Number(month) - 1, Number(day)) - firstDay) / dayInMilliseconds;
  const count = dailyArtworkPaths.length;
  return dailyArtworkPaths[((dayNumber % count) + count) % count];
}

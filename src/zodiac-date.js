import { signs } from './signs.js';
export const starts = [321,420,521,621,723,823,923,1023,1122,1222,120,219];

export function zodiacFor(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return null;
  const date = new Date(value + 'T00:00:00Z');
  if (Number.isNaN(+date) || date.toISOString().slice(0,10) !== value) return null;
  const key = date.getUTCMonth()*100 + 100 + date.getUTCDate();
  let selected = 9;
  for (let index = 0; index < starts.length; index++) {
    if (key >= starts[index] && (starts[index] > starts[selected] || starts[selected] > key)) selected = index;
  }
  return signs[selected];
}

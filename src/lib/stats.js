export const DIMENSIONS = [
  ['output_quality', 'Output Quality'],
  ['attendance', 'Attendance'],
  ['teamwork', 'Teamwork'],
];

export const STATUS = { open: 'In progress', met: 'Met', partly: 'Partly met', missed: 'Not met' };

export const average = (r) => (r.output_quality + r.attendance + r.teamwork) / 3;

const pad = (n) => String(n).padStart(2, '0');
export const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const monthName = (month) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export const SCORE_LABELS = ['', 'Poor', 'Needs work', 'Meets expectations', 'Good', 'Excellent'];

export const scoreTone = (n) =>
  n >= 4 ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : n >= 3 ? 'bg-amber-50 text-amber-800 ring-amber-200' : 'bg-rose-50 text-rose-700 ring-rose-200';

export const shiftMonth = (month, by) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
};

export const shortDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });

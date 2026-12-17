import { HttpError } from './http.js';

const fail = (message) => {
  throw new HttpError(400, message);
};

export function month(value, now = new Date()) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value || '')) fail('Invalid month');
  // One day of slack so time zones ahead of UTC are not rejected.
  const latest = new Date(now.getTime() + 86_400_000).toISOString().slice(0, 7);
  if (value > latest) fail('Month is in the future');
  return value;
}

export function previousMonth(value) {
  const [y, m] = value.split('-').map(Number);
  return new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
}

export function noteDate(value, now = new Date()) {
  const d = new Date(`${value}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '') || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value)
    fail('Invalid date');
  if (value > new Date(now.getTime() + 86_400_000).toISOString().slice(0, 10)) fail('Date is in the future');
  return value;
}

export function text(value, label, max, { optional = false } = {}) {
  const out = typeof value === 'string' ? value.trim() : '';
  if (!out && !optional) fail(`${label} is required`);
  if (out.length > max) fail(`${label} is too long (max ${max} characters)`);
  return out;
}

export function score(value, label) {
  if (!Number.isInteger(value) || value < 1 || value > 5) fail(`${label} must be a score from 1 to 5`);
  return value;
}

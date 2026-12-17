import { scoreTone } from '../lib/stats.js';

const initials = (name) => name.split(' ').map((p) => p[0]).slice(0, 2).join('');

export function Avatar({ name, className = 'h-8 w-8 text-xs' }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full border border-slate-200 bg-slate-100 font-semibold text-slate-600 ${className}`}>
      {initials(name)}
    </span>
  );
}

export function ScorePill({ value }) {
  return (
    <span className={`rounded px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${scoreTone(value)}`}>
      {value.toFixed(1)}
    </span>
  );
}

export const AiTag = ({ className = 'bg-indigo-600' }) => (
  <span className={`rounded-sm px-1.5 text-[10px] font-bold leading-4 tracking-wide text-white ${className}`}>AI</span>
);

// The button that runs an AI feature, with a visible line saying what it will do.
export function AiButton({ hint, action, busy, busyLabel, disabled, onClick }) {
  return (
    <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-1.5">
      <button type="button" className="btn-ai" disabled={disabled} aria-busy={busy} onClick={onClick}>
        <AiTag className="bg-white/20" /> {busy ? busyLabel : action}
      </button>
      <span className="min-w-0 flex-1 basis-40 text-xs text-indigo-800">{hint}</span>
    </div>
  );
}

// A row of figures separated by hairlines, instead of one icon card per number.
export function StatStrip({ children }) {
  return <div className="mb-5 grid divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">{children}</div>;
}

export function Stat({ label, value, hint, children }) {
  return (
    <div className="px-5 py-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
      {children}
    </div>
  );
}

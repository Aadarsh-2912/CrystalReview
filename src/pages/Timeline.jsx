import Status from '../components/Status.jsx';
import { ScorePill, Stat, StatStrip } from '../components/ui.jsx';
import { DIMENSIONS, SCORE_LABELS, STATUS, average, monthName } from '../lib/stats.js';
import { useLoad } from '../lib/useLoad.js';

const GOAL_TONE = {
  open: 'bg-brand-100 text-brand-700',
  met: 'bg-emerald-100 text-emerald-800',
  partly: 'bg-amber-100 text-amber-800',
  missed: 'bg-rose-100 text-rose-700',
};

function Change({ now, before }) {
  if (before === undefined || now === before) return null;
  const up = now > before;
  return (
    <span className={`text-xs font-semibold ${up ? 'text-emerald-600' : 'text-rose-600'}`}>
      {up ? '▲' : '▼'} {Math.abs(now - before)}
    </span>
  );
}

export default function Timeline() {
  const { data, error, reload } = useLoad('timeline');
  if (!data) return <Status error={error} onRetry={reload} />;
  const { reviews } = data;
  if (!reviews.length) return <p className="card text-center text-slate-500">No reviews yet. Your first one will appear here.</p>;

  const [latest, previous] = reviews;
  const trend = reviews.slice(0, 6).reverse();
  const assessed = reviews.filter((r) => r.goal && r.goal.status !== 'open');
  const met = assessed.filter((r) => r.goal.status === 'met').length;
  const diff = previous ? average(latest) - average(previous) : 0;

  return (
    <>
      <h1 className="text-2xl font-semibold text-slate-900">My check-ins</h1>
      <p className="mb-5 text-sm text-slate-500">Your scores, feedback and goals, newest first.</p>

      <StatStrip>
        <Stat
          label={`Latest average · ${monthName(latest.month)}`}
          value={average(latest).toFixed(1)}
          hint={!previous || Math.abs(diff) < 0.05 ? 'Out of 5' : `${diff > 0 ? 'Up' : 'Down'} ${Math.abs(diff).toFixed(1)} from the month before`}
        />
        <Stat label="Goals met" value={`${met} / ${assessed.length}`} hint="Of goals that have been assessed" />
        <Stat label="Reviews so far" value={reviews.length} />
      </StatStrip>

      {latest.goal && latest.goal.status === 'open' && (
        <section className="mb-4 rounded-2xl border border-l-4 border-slate-200 border-l-brand-500 bg-white px-5 py-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Your current goal</p>
            <p className="text-base font-semibold text-slate-900">{latest.goal.body}</p>
        </section>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <section className="card lg:sticky lg:top-4">
          <h2 className="title">Average, last {trend.length}</h2>
          <div className="mt-4 flex items-end gap-2">
            {trend.map((r) => (
              <div key={r.month} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-xs font-semibold">{average(r).toFixed(1)}</span>
                <div className="flex h-24 w-full items-end rounded-lg bg-slate-100">
                  <div className="w-full rounded-lg bg-brand-500" style={{ height: `${average(r) * 20}%` }} />
                </div>
                <span className="text-xs text-slate-500">{monthName(r.month).slice(0, 3)}</span>
              </div>
            ))}
          </div>
        </section>

        <ol className="space-y-4 lg:col-span-2">
          {reviews.map((r, i) => (
            <li key={r.month} className="card">
              <div className="flex items-center justify-between gap-2">
                <h2 className="title">{monthName(r.month)}</h2>
                <ScorePill value={average(r)} />
              </div>
              <dl className="my-4 space-y-2.5">
                {DIMENSIONS.map(([key, label]) => (
                  <div key={key} className="grid grid-cols-[7.5rem_1fr_3.5rem] items-center gap-3 text-sm">
                    <dt className="text-slate-600">{label}</dt>
                    <dd className="h-1.5 rounded-full bg-slate-100" title={SCORE_LABELS[r[key]]}>
                      <div className="h-1.5 rounded-full bg-brand-500" style={{ width: `${r[key] * 20}%` }} />
                    </dd>
                    <dd className="flex items-center gap-1.5 font-semibold">
                      {r[key]} <Change now={r[key]} before={reviews[i + 1]?.[key]} />
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Manager feedback</p>
              <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed">{r.comment}</p>
              {r.goal && (
                <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">Goal for the following month</span>
                    <span className={`rounded px-2 py-0.5 text-xs font-semibold ${GOAL_TONE[r.goal.status]}`}>{STATUS[r.goal.status]}</span>
                  </div>
                  <p className="mt-1">{r.goal.body}</p>
                  {r.goal.evidence && <p className="mt-1 text-xs text-slate-500">{r.goal.evidence}</p>}
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

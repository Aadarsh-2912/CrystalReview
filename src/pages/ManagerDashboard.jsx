import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import Status from '../components/Status.jsx';
import { Avatar, ScorePill, Stat, StatStrip } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { localDate, monthName, shiftMonth } from '../lib/stats.js';
import { useLoad } from '../lib/useLoad.js';

const FILTERS = [
  ['all', 'All', () => true],
  ['pending', 'To review', (e) => e.average === null],
  ['done', 'Reviewed', (e) => e.average !== null],
  ['quiet', 'No notes', (e) => e.noteCount === 0],
];

function QuickNote({ employee, onSaved, onClose }) {
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('notes', { method: 'POST', body: { employeeId: employee.id, date: localDate(), body } });
      toast.success(`Note added for ${employee.full_name}`);
      setBody('');
      onSaved();
    } catch (err) {
      toast.error(err.message);
    }
    setBusy(false);
  }

  return (
    <form className="mt-3 border-t border-slate-100 pt-3" onSubmit={submit}>
      <textarea
        className="input"
        rows={2}
        autoFocus
        maxLength={300}
        placeholder="What happened today? e.g. Cleared the dispatch backlog before noon."
        aria-label={`Note for ${employee.full_name}`}
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-xs text-slate-400">{body.length}/300 · dated today</span>
        <div className="flex gap-2">
          <button type="button" className="btn-ghost !px-3" aria-label="Close note" onClick={onClose}>
            <X size={16} />
          </button>
          <button className="btn-primary" disabled={busy || !body.trim()}>Save note</button>
        </div>
      </div>
    </form>
  );
}

export default function ManagerDashboard() {
  const today = localDate().slice(0, 7);
  const [params, setParams] = useSearchParams();
  const month = params.get('month') || today;
  const filter = params.get('show') || 'all';
  const [query, setQuery] = useState('');
  const { data, error, reload } = useLoad(`team?month=${month}`);
  const [noteFor, setNoteFor] = useState(null);
  // Keep the list on screen while it refreshes after a note.
  const [kept, setKept] = useState({ month: null, data: null });
  if (data && data !== kept.data) setKept({ month, data });
  const shown = data || (kept.month === month ? kept.data : null);

  const go = (next) => setParams({ month, show: filter, ...next });
  const team = shown?.team ?? [];
  const done = team.filter((e) => e.average !== null);
  const teamAverage = done.length ? (done.reduce((sum, e) => sum + e.average, 0) / done.length).toFixed(1) : '–';
  const matches = (FILTERS.find(([id]) => id === filter) ?? FILTERS[0])[2];
  const needle = query.trim().toLowerCase();
  const visible = team.filter((e) => matches(e) && `${e.full_name} ${e.job_title}`.toLowerCase().includes(needle));

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Team check-ins</h1>
          <p className="text-sm text-slate-500">Reviews for {monthName(month)}</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost !px-3" aria-label="Previous month" onClick={() => go({ month: shiftMonth(month, -1) })}>
            <ChevronLeft size={16} />
          </button>
          <input className="input !w-auto" type="month" aria-label="Review month" max={today} value={month} onChange={(e) => e.target.value && go({ month: e.target.value })} />
          <button className="btn-ghost !px-3" aria-label="Next month" disabled={month >= today} onClick={() => go({ month: shiftMonth(month, 1) })}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {!shown ? (
        <Status error={error} onRetry={reload} />
      ) : (
        <>
          <StatStrip>
            <Stat label="Reviewed" value={`${done.length} of ${team.length}`}>
              <div className="mt-2 h-1 rounded-full bg-slate-100" role="progressbar" aria-label="Reviews completed" aria-valuemin={0} aria-valuemax={team.length} aria-valuenow={done.length}>
                <div className="h-1 rounded-full bg-brand-500 transition-all" style={{ width: `${team.length ? (done.length / team.length) * 100 : 0}%` }} />
              </div>
            </Stat>
            <Stat label="Still to review" value={team.length - done.length} hint={`${team.filter((e) => e.noteCount === 0).length} with no notes this month`} />
            <Stat label="Team average" value={teamAverage} hint="Out of 5, reviewed people only" />
          </StatStrip>

          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
            <label className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="input !pl-10" type="search" placeholder="Search by name or job title" aria-label="Search team" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
            <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-200/70 p-1">
              {FILTERS.map(([id, label, test]) => (
                <button
                  key={id}
                  aria-pressed={filter === id}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold ${filter === id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
                  onClick={() => go({ show: id })}
                >
                  {label} <span className="text-slate-400">{team.filter(test).length}</span>
                </button>
              ))}
            </div>
          </div>

          {!visible.length && <p className="card text-center text-sm text-slate-500">No one matches. Try another search or filter.</p>}
          {visible.length > 0 && (
            <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {visible.map((e) => (
                <li key={e.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="flex min-w-0 flex-1 basis-56 items-center gap-3">
                      <Avatar name={e.full_name} />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">{e.full_name}</p>
                        <p className="truncate text-xs text-slate-500">{e.job_title}</p>
                      </div>
                    </div>
                    <span className="w-16 text-xs text-slate-500">
                      {e.noteCount} {e.noteCount === 1 ? 'note' : 'notes'}
                    </span>
                    <span className="w-20">
                      {e.average === null ? <span className="text-xs text-slate-400">Pending</span> : <ScorePill value={e.average} />}
                    </span>
                    <div className="ml-auto flex w-full justify-end gap-2 sm:w-52">
                      {month === today && (
                        <button className="btn text-brand-600 hover:bg-brand-50" aria-expanded={noteFor === e.id} onClick={() => setNoteFor(noteFor === e.id ? null : e.id)}>
                          Add note
                        </button>
                      )}
                      <Link className={`w-24 ${e.average === null ? 'btn-primary' : 'btn-ghost'}`} to={`/review/${e.id}/${month}`}>
                        {e.average === null ? 'Review' : 'Edit'}
                      </Link>
                    </div>
                  </div>
                  {noteFor === e.id && <QuickNote employee={e} onSaved={reload} onClose={() => setNoteFor(null)} />}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}

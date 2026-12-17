import { ArrowLeft, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Status from '../components/Status.jsx';
import { AiButton, AiTag, Avatar, ScorePill } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { DIMENSIONS, SCORE_LABELS, STATUS, average, localDate, monthName, shortDate } from '../lib/stats.js';
import { useLoad } from '../lib/useLoad.js';

const cites = (refs) => refs.map((r) => `[${r}]`).join(' ');

const NOTE_STARTERS = ['Completed ', 'Helped ', 'Arrived late ', 'Customer feedback: ', 'Missed '];

const lastDay = (month) => {
  const [y, m] = month.split('-').map(Number);
  return `${month}-${new Date(Date.UTC(y, m, 0)).getUTCDate()}`;
};

function Editor({ data, month, onNotesChanged }) {
  const { employee, review, previousReview, notes, goal, previousGoal } = data;
  const navigate = useNavigate();
  const [scores, setScores] = useState(() => Object.fromEntries(DIMENSIONS.map(([k]) => [k, review?.[k] ?? null])));
  const [comment, setComment] = useState(review?.comment ?? '');
  const [nextGoal, setNextGoal] = useState(goal?.body ?? '');
  const [status, setStatus] = useState(previousGoal && previousGoal.status !== 'open' ? previousGoal.status : '');
  const [evidence, setEvidence] = useState(previousGoal?.evidence ?? '');
  const [draft, setDraft] = useState(null);
  const [check, setCheck] = useState(null);
  const [noteText, setNoteText] = useState('');
  const today = localDate();
  const maxDate = lastDay(month) < today ? lastDay(month) : today;
  const [noteDate, setNoteDate] = useState(maxDate);
  const [busy, setBusy] = useState('');
  const [doomed, setDoomed] = useState(null);

  const missing = [!DIMENSIONS.every(([k]) => scores[k]) && 'all three scores', !comment.trim() && 'a comment'].filter(Boolean);
  const ready = !missing.length;
  const dirty =
    DIMENSIONS.some(([k]) => scores[k] !== (review?.[k] ?? null)) ||
    comment !== (review?.comment ?? '') ||
    nextGoal !== (goal?.body ?? '');

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function run(label, task) {
    setBusy(label);
    try {
      await task();
    } catch (e) {
      toast.error(e.message);
    }
    setBusy('');
  }

  const ai = (action) => api('ai', { method: 'POST', body: { action, employeeId: employee.id, month, comment } });

  // Note numbers change when notes change, so older AI output would cite the wrong lines.
  const notesChanged = () => {
    setDraft(null);
    setCheck(null);
    onNotesChanged();
  };

  const addNote = (e) => {
    e.preventDefault();
    run('note', async () => {
      await api('notes', { method: 'POST', body: { employeeId: employee.id, date: noteDate, body: noteText } });
      setNoteText('');
      notesChanged();
    });
  };

  const removeNote = (id) =>
    run('note', async () => {
      await api(`notes?id=${id}`, { method: 'DELETE' });
      notesChanged();
    });

  const save = () =>
    run('save', async () => {
      await api('review', {
        method: 'POST',
        body: {
          employeeId: employee.id,
          month,
          ...scores,
          comment,
          goal: nextGoal,
          previousStatus: previousGoal ? status || 'open' : null,
          previousEvidence: status ? evidence : '',
        },
      });
      toast.success(`Review saved for ${employee.full_name}`);
      navigate(`/?month=${month}`);
    });

  return (
    <div className="grid items-start gap-4 lg:grid-cols-5">
      <div className="panel lg:col-span-2">
        <section className="p-5">
          <h2 className="title">Evidence from {monthName(month)}</h2>
          <p className="text-xs text-slate-500">Drafts are based only on these notes.</p>
          {notes.length === 0 && (
            <p className="mt-3 rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">No notes yet. Add one below.</p>
          )}
          <ol className="mt-2 divide-y divide-slate-100">
            {notes.map((n, i) => (
              <li key={n.id} className="flex items-start gap-3 py-2.5 text-sm">
                <span className="w-4 shrink-0 font-semibold text-slate-400">{i + 1}</span>
                <p className="min-w-0 flex-1 break-words">
                  {n.body}
                  <span className="block text-xs text-slate-400">{shortDate(n.note_date)}</span>
                </p>
                <button
                  className="p-1 text-slate-400 hover:text-rose-600"
                  aria-label={`Delete note ${i + 1}`}
                  disabled={!!busy}
                  onClick={() => setDoomed(n)}
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ol>
          {doomed && (
            <ConfirmDialog
              title="Delete this note?"
              confirmLabel="Delete note"
              onCancel={() => setDoomed(null)}
              onConfirm={() => {
                setDoomed(null);
                removeNote(doomed.id);
              }}
            >
              <p className="break-words rounded-lg bg-slate-50 p-3">{doomed.body}</p>
              <p className="mt-2">This can’t be undone.</p>
            </ConfirmDialog>
          )}
          <form className="mt-3 space-y-2 border-t border-slate-100 pt-3" onSubmit={addNote}>
            <div className="flex flex-wrap gap-1.5">
              {NOTE_STARTERS.map((text) => (
                <button key={text} type="button" className="chip" onClick={() => setNoteText(text)}>{text.replace(/[: ]+$/, '')}</button>
              ))}
            </div>
            <textarea className="input" rows={2} maxLength={300} placeholder="Add a note about something that happened" aria-label="New note" value={noteText} onChange={(e) => setNoteText(e.target.value)} />
            <div className="flex gap-2">
              <input className="input !w-auto flex-1" type="date" aria-label="Note date" min={`${month}-01`} max={maxDate} value={noteDate} onChange={(e) => setNoteDate(e.target.value)} />
              <button className="btn-ghost" disabled={!!busy || !noteText.trim() || !noteDate}>Add note</button>
            </div>
          </form>
        </section>

        {previousReview && (
          <section className="p-5">
            <h2 className="title">Last month</h2>
            <dl className="mt-2 grid grid-cols-3 gap-2">
              {DIMENSIONS.map(([key, label]) => (
                <div key={key}>
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="text-lg font-semibold text-slate-900">{previousReview[key]}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-slate-600">{previousReview.comment}</p>
          </section>
        )}

        {previousGoal && (
          <section className="ai-zone p-5">
            <h2 className="title">Last month’s goal</h2>
            <p className="mt-1 text-sm">{previousGoal.body}</p>
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Goal outcome">
              {['met', 'partly', 'missed'].map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={status === s}
                  className={`chip !py-2 ${status === s ? '!border-brand-500 !bg-brand-500 !text-white' : ''}`}
                  onClick={() => {
                    setStatus(status === s ? '' : s);
                    setEvidence('');
                  }}
                >
                  {STATUS[s]}
                </button>
              ))}
            </div>
            <div className="mt-3">
              <AiButton
                hint="Compares this month’s notes with the goal"
                action="Check progress"
                busy={busy === 'progress'}
                busyLabel="Checking…"
                disabled={!!busy}
                onClick={() => run('progress', async () => setCheck(await ai('progress')))}
              />
            </div>
            {check && (
              <div className="ai-result mt-3">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  <AiTag /> Suggested: {STATUS[check.status] ?? 'Not enough evidence'} {cites(check.notes)}
                </p>
                <p>{check.reason}</p>
                {check.status !== 'no_evidence' && (
                  <button
                    className="btn-ghost mt-2"
                    onClick={() => {
                      setStatus(check.status);
                      setEvidence(check.reason);
                    }}
                  >
                    Accept
                  </button>
                )}
              </div>
            )}
          </section>
        )}
      </div>

      <div className="panel lg:col-span-3">
        <section className="space-y-3 p-5">
          <h2 className="title">Scores</h2>
          {DIMENSIONS.map(([key, label]) => (
            <div key={key} role="group" aria-label={label} className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium">{label}</p>
                <p className="text-xs text-slate-500">{SCORE_LABELS[scores[key] ?? 0] || 'Not scored'}</p>
              </div>
              <div className="inline-flex overflow-hidden rounded-md border border-slate-300">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    title={SCORE_LABELS[n]}
                    aria-pressed={scores[key] === n}
                    aria-label={`${label}: ${n}, ${SCORE_LABELS[n]}`}
                    className={`h-10 w-11 border-l border-slate-300 text-sm font-medium transition-colors first:border-l-0 focus-visible:ring-inset focus-visible:ring-offset-0 ${
                      scores[key] === n ? 'bg-brand-500 text-white' : 'bg-white hover:bg-slate-50'
                    }`}
                    onClick={() => setScores((current) => ({ ...current, [key]: n }))}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <p className="text-xs text-slate-400">1 is poor, 3 meets expectations, 5 is excellent.</p>
        </section>

        <section className="ai-zone space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="title">Feedback</h2>
            <AiButton
              hint={notes.length ? 'Writes a draft from this month’s notes, citing each one' : 'Add a note first'}
              action="Draft from notes"
              busy={busy === 'draft'}
              busyLabel="Drafting…"
              disabled={!!busy || notes.length === 0}
              onClick={() => run('draft', async () => setDraft(await ai('draft')))}
            />
          </div>
          {draft && (
            <div className="ai-result">
              <p className="mb-2 flex items-center gap-2 font-semibold">
                <AiTag /> Draft for you to edit
              </p>
              <ul className="space-y-1">
                {draft.sentences.map((line, i) => (
                  <li key={i}>
                    {line.text} <span className="font-semibold text-indigo-700">{cites(line.notes)}</span>
                  </li>
                ))}
              </ul>
              {draft.gaps.length > 0 && <p className="mt-2 text-amber-800">Gaps: {draft.gaps.join(' ')}</p>}
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  className="btn-primary"
                  onClick={() => {
                    setComment(draft.sentences.map((line) => line.text).join(' '));
                    setDraft(null);
                  }}
                >
                  {comment.trim() ? 'Replace my comment' : 'Use this draft'}
                </button>
                <button className="btn-ghost" onClick={() => setDraft(null)}>Dismiss</button>
              </div>
            </div>
          )}
          <textarea className="input" rows={6} maxLength={2000} aria-label="Comment" placeholder="What went well? What should change? Give an example." value={comment} onChange={(e) => setComment(e.target.value)} />
          <p className="text-right text-xs text-slate-400">{comment.length}/2000</p>
        </section>

        <section className="ai-zone space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="title">Goal for next month <span className="text-xs font-normal text-slate-400">optional</span></h2>
            <AiButton
              hint={comment.trim() ? 'Turns your comment into one clear goal' : 'Write a comment first'}
              action="Suggest goal"
              busy={busy === 'goal'}
              busyLabel="Thinking…"
              disabled={!!busy || !comment.trim()}
              onClick={() => run('goal', async () => setNextGoal((await ai('goal')).goal))}
            />
          </div>
          <input className="input" maxLength={300} aria-label="Goal for next month" placeholder="e.g. Update the dispatch sheet the same day" value={nextGoal} onChange={(e) => setNextGoal(e.target.value)} />
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-2xl bg-slate-50 px-5 py-3">
          <p className="text-sm text-slate-600">
            {ready ? <>Average <ScorePill value={average(scores)} /></> : `Still needed: ${missing.join(' and ')}`}
          </p>
          <button className="btn-primary" disabled={!ready || !!busy} onClick={save}>
            {busy === 'save' ? 'Saving…' : review ? 'Update review' : 'Submit review'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ReviewForm() {
  const { employeeId, month } = useParams();
  const { data, error, reload } = useLoad(`review?employeeId=${encodeURIComponent(employeeId)}&month=${month}`);
  // Keep the form mounted while notes reload, so unsaved input is not lost.
  const key = `${employeeId}-${month}`;
  const [kept, setKept] = useState({ key: null, data: null });
  if (data && data !== kept.data) setKept({ key, data });
  const shown = data || (kept.key === key ? kept.data : null);

  return (
    <>
      <Link className="mb-3 inline-flex items-center gap-1 text-sm text-brand-600" to={`/?month=${month}`}>
        <ArrowLeft size={16} /> Back to team
      </Link>
      {!shown ? (
        <Status error={error} onRetry={reload} />
      ) : (
        <>
          <div className="mb-5 flex items-center gap-3">
            <Avatar name={shown.employee.full_name} className="h-10 w-10 text-sm" />
            <div>
              <h1 className="text-xl font-semibold text-slate-900">{shown.employee.full_name}</h1>
              <p className="text-sm text-slate-500">
                {shown.employee.job_title} · {monthName(month)} review
              </p>
            </div>
          </div>
          <Editor key={key} data={shown} month={month} onNotesChanged={reload} />
        </>
      )}
    </>
  );
}

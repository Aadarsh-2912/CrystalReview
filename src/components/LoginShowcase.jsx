import { AiTag } from './ui.jsx';

// The brand side of the sign-in page: the mark, one line, and a picture of what a review looks like.
const TREND = [52, 62, 58, 74, 70, 88];
const SCORES = [
  ['Output Quality', 4],
  ['Attendance', 3],
  ['Teamwork', 5],
];

export default function LoginShowcase() {
  return (
    // The clip-path gives the slanted edge; the extra right padding keeps content clear of it.
    <aside className="relative hidden flex-col gap-10 overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-600 py-12 pl-12 pr-32 text-white [clip-path:polygon(0_0,100%_0,84%_100%,0_100%)] lg:flex xl:pl-16">
      {/* The arrow mark is the left part of the logo file: the box is sized to show only that. */}
      <div
        aria-hidden="true"
        className="absolute -right-10 top-6 aspect-[793/520] w-96 bg-left bg-no-repeat opacity-[0.08] invert"
        style={{ backgroundImage: 'url(/crystal-logo.png)', backgroundSize: 'auto 100%' }}
      />
      <img src="/crystal-logo.png" alt="Crystal, Cold Chain Solution Company" className="relative h-14 w-auto self-start brightness-0 invert" />

      <h1 className="relative max-w-lg text-4xl font-semibold leading-[1.1] tracking-tight xl:text-5xl">Reviews that remember the whole month.</h1>

      {/* Illustrative only, so it is hidden from screen readers. */}
      <div aria-hidden="true" className="relative flex w-full max-w-lg flex-1 flex-col justify-center gap-4 text-slate-800">
        <div className="rounded-2xl bg-white p-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <span className="flex-1">
              <span className="block text-sm font-semibold">Monthly review</span>
              <span className="block text-xs text-slate-500">Sample</span>
            </span>
            <span className="text-2xl font-semibold text-brand-600">4.0</span>
          </div>
          <div className="mt-4 space-y-2.5">
            {SCORES.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 text-xs text-slate-500">
                {label}
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= value ? 'bg-brand-500' : 'bg-slate-100'}`} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="flex items-center gap-2.5 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-2xl">
          <AiTag className="bg-white/20" />
          Drafts from notes · Checks goals
        </p>

        <div className="grid grid-cols-[1.4fr_1fr] gap-4">
          <div className="rounded-2xl bg-white/10 p-4 ring-1 ring-inset ring-white/15">
            <p className="text-xs text-brand-200">Six months</p>
            <div className="mt-3 flex h-20 items-end gap-2">
              {TREND.map((height, i) => (
                <span key={i} className={`flex-1 rounded-t ${i === TREND.length - 1 ? 'bg-white' : 'bg-white/30'}`} style={{ height: `${height}%` }} />
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-between rounded-2xl bg-white p-4 shadow-2xl">
            <p className="text-xs text-slate-500">Goal</p>
            <p className="text-sm font-semibold leading-snug">On time for handover</p>
            <span className="self-start rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">Met</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

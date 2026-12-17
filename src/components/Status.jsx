export default function Status({ error, onRetry }) {
  if (!error) return <p className="py-10 text-center text-slate-500">Loading…</p>;
  return (
    <div className="card text-center">
      <p className="text-red-700">{error}</p>
      <button className="btn-ghost mt-3" onClick={onRetry}>Try again</button>
    </div>
  );
}

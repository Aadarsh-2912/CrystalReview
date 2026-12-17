export default function Brand() {
  return (
    <span className="flex items-center gap-3">
      <img src="/crystal-logo.png" alt="Crystal" className="h-8 w-auto sm:h-9" />
      <span className="hidden border-l border-slate-300 pl-3 font-semibold text-slate-900 sm:inline">CrystalReview</span>
    </span>
  );
}

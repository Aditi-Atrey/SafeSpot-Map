import { Loader2, Search, X } from "lucide-react";

export const SearchBar = ({ query, setQuery, onSearch, searching, testId, className = "" }) => (
  <form
    onSubmit={(e) => { e.preventDefault(); onSearch(); }}
    className={`group flex items-center gap-2 rounded-full border border-[#1E293B] bg-white/[0.04] py-1.5 pl-4 pr-1.5 transition-[border-color,background-color] focus-within:border-emerald-500/60 focus-within:bg-white/[0.07] ${className}`}
  >
    <Search size={16} className="shrink-0 text-slate-500 group-focus-within:text-emerald-400" />
    <input
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search area, metro station, or safe spot..."
      data-testid={`${testId}-input`}
      className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
    />
    {query && (
      <button type="button" onClick={() => setQuery("")} data-testid={`${testId}-clear`} className="text-slate-500 hover:text-white" aria-label="Clear search">
        <X size={14} />
      </button>
    )}
    <button
      type="submit"
      disabled={searching || !query.trim()}
      data-testid={`${testId}-submit`}
      className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200 transition-[background-color] hover:bg-emerald-500 hover:text-[#04140d] disabled:opacity-40 disabled:hover:bg-white/10 disabled:hover:text-slate-200"
    >
      {searching ? <Loader2 size={12} className="animate-spin" /> : <Search size={12} />} Search Map
    </button>
  </form>
);

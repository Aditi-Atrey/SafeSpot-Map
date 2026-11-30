import { ChevronUp, MapPinOff } from "lucide-react";
import { Switch } from "../ui/switch";
import { CATEGORIES } from "../../lib/safespot";
import { SearchBar } from "./SearchBar";
import { SpotCard } from "./SpotCard";

const FILTERS = [["all", "All", "#E2E8F0"], ...Object.entries(CATEGORIES).map(([k, c]) => [k, c.label, c.color])];

const FilterPills = ({ category, setCategory }) => (
  <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
    {FILTERS.map(([key, label, color]) => {
      const active = category === key;
      return (
        <button
          key={key}
          onClick={() => setCategory(key)}
          data-testid={`filter-${key}`}
          className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-[background-color,border-color,color] ${
            active ? "text-[#0B1120]" : "border-[#1E293B] bg-white/[0.03] text-slate-300 hover:border-slate-600"
          }`}
          style={active ? { background: color, borderColor: color } : undefined}
        >
          {key !== "all" && <span className="h-2 w-2 rounded-full" style={{ background: active ? "#0B1120" : color }} />}
          {label}
        </button>
      );
    })}
  </div>
);

export const Sidebar = ({ spots, total, filters, selectedId, onSelect, open, setOpen, query, setQuery, onSearch, searching }) => (
  <aside
    data-testid="sidebar"
    className={`glass fixed inset-x-0 bottom-0 z-[1100] flex h-[72dvh] flex-col rounded-t-3xl transition-transform duration-500 md:static md:z-auto md:h-full md:w-[380px] md:shrink-0 md:translate-y-0 md:rounded-none md:border-y-0 md:border-l-0 ${
      open ? "translate-y-0" : "translate-y-[calc(72dvh-118px)]"
    }`}
  >
    <button onClick={() => setOpen(!open)} data-testid="drawer-toggle" className="flex w-full flex-col items-center gap-1 pt-2.5 md:hidden">
      <span className="h-1 w-10 rounded-full bg-slate-600" />
      <span className="flex items-center gap-1 text-xs font-semibold text-slate-300">
        {spots.length} SafeSpots
        <ChevronUp size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </span>
    </button>
    <div className="space-y-4 border-b border-[#1E293B] px-5 pb-4 pt-3 md:pt-5">
      <SearchBar query={query} setQuery={setQuery} onSearch={onSearch} searching={searching} testId="mobile-search" className="md:hidden" />
      <FilterPills category={filters.category} setCategory={filters.setCategory} />
      <label className="flex items-center justify-between gap-3 text-sm text-slate-300">
        <span>
          Verified Only <span className="text-slate-500">(20+ votes)</span>
        </span>
        <Switch checked={filters.verifiedOnly} onCheckedChange={filters.setVerifiedOnly} data-testid="verified-only-toggle" className="data-[state=checked]:bg-emerald-500" />
      </label>
    </div>
    <div className="flex items-center justify-between px-5 pt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
      <span data-testid="spot-count">{spots.length} of {total} spots</span>
      <span>Worldwide</span>
    </div>
    <div className="flex-1 space-y-3 overflow-y-auto px-5 pb-8 pt-3" data-testid="spot-list">
      {spots.map((s, i) => (
        <SpotCard key={s.id} spot={s} index={i} selected={s.id === selectedId} onClick={() => onSelect(s)} />
      ))}
      {spots.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-12 text-center text-sm text-slate-500" data-testid="empty-state">
          <MapPinOff size={28} />
          No spots match your filters yet.
        </div>
      )}
    </div>
  </aside>
);

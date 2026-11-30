import { ShieldCheck, Plus, Siren } from "lucide-react";
import { SearchBar } from "./SearchBar";

export const Header = ({ query, setQuery, onSearch, searching, onReport, onSos }) => (
  <header className="relative z-[1200] flex h-16 items-center gap-3 border-b border-[#1E293B] bg-[#0B1120]/85 px-3 backdrop-blur-xl sm:px-5">
    <div className="flex min-w-0 items-center gap-2.5 md:w-[340px]" data-testid="app-logo">
      <div className="logo-glow grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-emerald-500/40 bg-emerald-500/10">
        <ShieldCheck size={20} className="text-emerald-400" />
      </div>
      <span className="font-display truncate text-base font-bold tracking-tight text-white sm:text-lg">
        SafeSpot <span className="text-emerald-400">Map</span>
      </span>
    </div>
    <div className="hidden flex-1 justify-center md:flex">
      <SearchBar query={query} setQuery={setQuery} onSearch={onSearch} searching={searching} testId="header-search" className="w-full max-w-md" />
    </div>
    <div className="ml-auto flex items-center gap-2">
      <button
        onClick={onReport}
        data-testid="report-spot-btn"
        className="flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-2 text-sm font-semibold text-[#04140d] shadow-[0_0_24px_rgba(16,185,129,0.35)] transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-emerald-400 active:translate-y-0 sm:px-4"
      >
        <Plus size={16} strokeWidth={2.75} />
        <span className="hidden sm:inline">Report SafeSpot</span>
        <span className="sm:hidden">Report</span>
      </button>
      <button
        onClick={onSos}
        data-testid="sos-btn"
        className="sos-pulse flex items-center gap-1.5 rounded-full border border-red-500/60 bg-red-500/15 px-3 py-2 text-sm font-semibold text-red-300 transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-red-500/25 sm:px-4"
      >
        <Siren size={16} />
        <span className="hidden sm:inline">Emergency SOS</span>
        <span className="sm:hidden">SOS</span>
      </button>
    </div>
  </header>
);

import { BadgeCheck, Star, Users } from "lucide-react";
import { CATEGORIES } from "../../lib/safespot";

export const CategoryBadge = ({ category }) => {
  const c = CATEGORIES[category];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ color: c.color, background: `${c.color}1A`, border: `1px solid ${c.color}40` }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.color }} />
      {c.short}
    </span>
  );
};

export const RatingPill = ({ rating, testId }) => (
  <span data-testid={testId} className="inline-flex items-center gap-1 rounded-full bg-amber-400/10 px-2 py-0.5 text-xs font-bold text-amber-300">
    <Star size={11} className="fill-amber-300" /> {rating.toFixed(1)}
  </span>
);

export const SpotCard = ({ spot, selected, onClick, index }) => {
  const extra = spot.tags.length - 3;
  return (
    <button
      onClick={onClick}
      data-testid={`spot-card-${spot.id}`}
      style={{ animationDelay: `${index * 50}ms`, "--c": CATEGORIES[spot.category].color }}
      className={`ss-rise spot-card w-full rounded-2xl border p-4 text-left transition-[border-color,background-color,transform] hover:-translate-y-0.5 ${
        selected ? "border-[var(--c)] bg-white/[0.07]" : "border-[#1E293B] bg-white/[0.025] hover:border-slate-600 hover:bg-white/[0.05]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display flex items-center gap-1.5 text-[15px] font-bold leading-snug text-white">
          {spot.name}
          {spot.verified && <BadgeCheck size={16} className="shrink-0 text-emerald-400" data-testid={`spot-card-verified-${spot.id}`} />}
        </h3>
        <RatingPill rating={spot.rating} testId={`spot-card-rating-${spot.id}`} />
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        <CategoryBadge category={spot.category} />
        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400" data-testid={`spot-card-votes-${spot.id}`}>
          <Users size={11} /> {spot.votes} {spot.votes === 1 ? "confirmation" : "confirmations"}
        </span>
      </div>
      {spot.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {spot.tags.slice(0, 3).map((t) => (
            <span key={t} className="rounded-md border border-[#1E293B] bg-[#0B1120]/60 px-2 py-0.5 text-[11px] text-slate-300">{t}</span>
          ))}
          {extra > 0 && <span className="px-1 py-0.5 text-[11px] text-slate-500">+{extra}</span>}
        </div>
      )}
    </button>
  );
};

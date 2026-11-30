import { BadgeCheck, CircleDashed, Navigation, ThumbsUp, X, Check, Loader2 } from "lucide-react";
import { CATEGORIES, VERIFY_THRESHOLD, safetyScore } from "../../lib/safespot";
import { CategoryBadge, RatingPill } from "./SpotCard";

const ScoreBar = ({ score }) => {
  const color = score >= 85 ? "#10B981" : score >= 65 ? "#F59E0B" : "#EF4444";
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">Live safety score</span>
        <span className="font-display text-xl font-bold" style={{ color }} data-testid="detail-safety-score">{score}<span className="text-xs text-slate-500">/100</span></span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5">
        <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${score}%`, background: color, boxShadow: `0 0 12px ${color}` }} />
      </div>
    </div>
  );
};

export const SpotDetail = ({ spot, voted, voting, onConfirm, onClose }) => {
  const cat = CATEGORIES[spot.category];
  const remaining = Math.max(0, VERIFY_THRESHOLD - spot.votes);
  return (
    <div
      key={spot.id}
      data-testid="spot-detail"
      className="ss-rise glass-strong fixed inset-x-3 bottom-3 z-[1300] max-h-[70dvh] overflow-y-auto rounded-3xl md:absolute md:inset-x-auto md:bottom-auto md:left-5 md:top-5 md:w-[370px] md:max-h-[calc(100%-40px)]"
      style={{ borderTop: `2px solid ${cat.color}` }}
    >
      <div className="p-5">
        <div className="flex items-center justify-between">
          <CategoryBadge category={spot.category} />
          <button onClick={onClose} data-testid="detail-close" className="rounded-full p-1.5 text-slate-400 hover:bg-white/5 hover:text-white" aria-label="Close details">
            <X size={16} />
          </button>
        </div>
        <h2 className="font-display mt-3 text-xl font-bold leading-tight text-white" data-testid="detail-name">{spot.name}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <RatingPill rating={spot.rating} testId="detail-rating" />
          {spot.verified ? (
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-400" data-testid="detail-verified"><BadgeCheck size={14} /> Community verified</span>
          ) : (
            <span className="inline-flex items-center gap-1 text-slate-400" data-testid="detail-unverified"><CircleDashed size={13} /> Unverified · {remaining} more to verify</span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-[1fr_auto] items-end gap-4 rounded-2xl border border-[#1E293B] bg-[#0B1120]/50 p-4">
          <ScoreBar score={safetyScore(spot)} />
          <div className="border-l border-[#1E293B] pl-4 text-right">
            <div className="font-display text-2xl font-bold text-white" data-testid="detail-votes">{spot.votes}</div>
            <div className="text-[10px] uppercase tracking-[0.12em] text-slate-500">Confirmations</div>
          </div>
        </div>

        {spot.description && <p className="mt-4 text-sm leading-relaxed text-slate-300" data-testid="detail-description">{spot.description}</p>}

        {spot.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {spot.tags.map((t) => (
              <span key={t} className="rounded-md border border-[#1E293B] bg-white/[0.03] px-2 py-1 text-[11px] text-slate-200">{t}</span>
            ))}
          </div>
        )}

        <div className="mt-5 flex gap-2">
          <button
            onClick={onConfirm}
            disabled={voted || voting}
            data-testid="confirm-safe-btn"
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-[transform,background-color] active:scale-95 ${
              voted ? "cursor-default border border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "bg-emerald-500 text-[#04140d] hover:bg-emerald-400"
            }`}
          >
            {voting ? <Loader2 size={16} className="animate-spin" /> : voted ? <Check size={16} /> : <ThumbsUp size={16} />}
            {voted ? "You confirmed this spot" : "Confirm Safe (+1)"}
          </button>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}`}
            target="_blank"
            rel="noreferrer"
            data-testid="detail-directions"
            className="grid w-12 place-items-center rounded-xl border border-[#1E293B] text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
            aria-label="Directions"
          >
            <Navigation size={16} />
          </a>
        </div>
        <p className="mt-3 text-center font-mono text-[10px] text-slate-500">{spot.lat.toFixed(5)}, {spot.lng.toFixed(5)}</p>
      </div>
    </div>
  );
};

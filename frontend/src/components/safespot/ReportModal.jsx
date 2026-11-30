import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Crosshair, Loader2, MapPinPlus, Star } from "lucide-react";
import { Modal } from "./Modal";
import { CATEGORIES, FEATURE_TAGS, api, getPosition } from "../../lib/safespot";

const empty = { name: "", category: "", rating: 0, tags: [], description: "", lat: "", lng: "" };
const Label = ({ children }) => <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{children}</div>;
const inputCls = "w-full rounded-xl border border-[#1E293B] bg-[#0B1120]/70 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 transition-colors focus:border-emerald-500/60 focus:outline-none";

export const ReportModal = ({ open, coords, onPick, onLocated, onClose, onCreated }) => {
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    if (open) setF(empty);
  }, [open]);

  useEffect(() => {
    if (!coords) return;
    setF((p) => (parseFloat(p.lat) === coords[0] && parseFloat(p.lng) === coords[1] ? p : { ...p, lat: coords[0].toFixed(6), lng: coords[1].toFixed(6) }));
  }, [coords, open]);

  const useMyLocation = async () => {
    setLocating(true);
    try {
      const pos = await getPosition();
      onLocated(pos);
      toast.success("Using your current GPS location");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLocating(false);
    }
  };

  const setCoord = (k, v) => {
    const next = { ...f, [k]: v };
    setF(next);
    const lat = parseFloat(next.lat), lng = parseFloat(next.lng);
    if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) onPick([lat, lng]);
  };

  const toggleTag = (t) => set("tags", f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t]);

  const submit = async (e) => {
    e.preventDefault();
    const lat = parseFloat(f.lat), lng = parseFloat(f.lng);
    if (f.name.trim().length < 2) return toast.error("Give the spot a name");
    if (!f.category) return toast.error("Pick a category");
    if (!f.rating) return toast.error("Choose a safety rating");
    if (Number.isNaN(lat) || Number.isNaN(lng)) return toast.error("Add a location: tap the map or use your current location");
    setBusy(true);
    try {
      const spot = await api.create({ name: f.name.trim(), category: f.category, rating: f.rating, tags: f.tags, description: f.description.trim(), lat, lng });
      toast.success("SafeSpot reported. Thanks for keeping your community safer!");
      onCreated(spot);
    } catch {
      toast.error("Could not save the spot. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} side testId="report-modal" title="Report a SafeSpot" subtitle="Share a place others can rely on." icon={<div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/15 text-emerald-400"><MapPinPlus size={20} /></div>}>
      <form onSubmit={submit} className="space-y-6">
        <div>
          <Label>Location</Label>
          <div className="grid grid-cols-2 gap-2">
            <input className={`${inputCls} font-mono`} placeholder="Latitude" value={f.lat} onChange={(e) => setCoord("lat", e.target.value)} data-testid="report-lat-input" />
            <input className={`${inputCls} font-mono`} placeholder="Longitude" value={f.lng} onChange={(e) => setCoord("lng", e.target.value)} data-testid="report-lng-input" />
          </div>
          <button type="button" onClick={useMyLocation} data-testid="report-use-location-btn" className="mt-2 flex items-center gap-2 text-xs font-semibold text-sky-400 hover:text-sky-300">
            {locating ? <Loader2 size={14} className="animate-spin" /> : <Crosshair size={14} />} Use My Current Location
          </button>
        </div>

        <div>
          <Label>Spot name</Label>
          <input className={inputCls} placeholder="e.g. Chhatrapati Square Police Booth" value={f.name} maxLength={80} onChange={(e) => set("name", e.target.value)} data-testid="report-name-input" />
        </div>

        <div>
          <Label>Category</Label>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(CATEGORIES).map(([k, c]) => {
              const Icon = c.icon, active = f.category === k;
              return (
                <button type="button" key={k} onClick={() => set("category", k)} data-testid={`report-category-${k}`}
                  className="flex flex-col items-center gap-2 rounded-2xl border p-3 text-center text-xs font-semibold transition-[background-color,border-color,transform] hover:-translate-y-0.5"
                  style={{ borderColor: active ? c.color : "#1E293B", background: active ? `${c.color}1F` : "rgba(255,255,255,0.02)", color: active ? c.color : "#CBD5E1" }}>
                  <span className="grid h-9 w-9 place-items-center rounded-full" style={{ background: `${c.color}26`, color: c.color }}><Icon size={17} /></span>
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <Label>Safety rating</Label>
          <div className="flex gap-1.5" data-testid="report-rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} onClick={() => set("rating", n)} data-testid={`report-star-${n}`} className="transition-transform hover:scale-110 active:scale-95" aria-label={`${n} stars`}>
                <Star size={28} className={n <= f.rating ? "fill-amber-400 text-amber-400" : "text-slate-600"} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label>Safety & accessibility features</Label>
          <div className="flex flex-wrap gap-2">
            {FEATURE_TAGS.map((t) => {
              const on = f.tags.includes(t);
              return (
                <button type="button" key={t} onClick={() => toggleTag(t)} data-testid={`report-tag-${t.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-[background-color,border-color,color] ${on ? "border-emerald-500 bg-emerald-500/15 text-emerald-300" : "border-[#1E293B] text-slate-300 hover:border-slate-600"}`}>
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <Label>Description</Label>
          <textarea className={`${inputCls} min-h-[88px] resize-none`} maxLength={500} placeholder="Who's on duty, timings, lighting, anything that helps..." value={f.description} onChange={(e) => set("description", e.target.value)} data-testid="report-description-input" />
        </div>

        <button type="submit" disabled={busy} data-testid="report-submit-btn" className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-bold text-[#04140d] transition-[background-color,transform] hover:bg-emerald-400 active:scale-[0.98] disabled:opacity-60">
          {busy && <Loader2 size={16} className="animate-spin" />} Submit SafeSpot
        </button>
      </form>
    </Modal>
  );
};

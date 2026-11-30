import { useState } from "react";
import { toast } from "sonner";
import { Ambulance, Copy, Loader2, Phone, ShieldAlert, Siren, UserRound } from "lucide-react";
import { Modal } from "./Modal";
import { copyText, getPosition } from "../../lib/safespot";

const LINES = [
  { num: "112", label: "National Emergency", sub: "Police · Fire · Ambulance", icon: Siren, color: "#EF4444" },
  { num: "1091", label: "Women Helpline", sub: "24/7 women in distress", icon: UserRound, color: "#EC4899" },
  { num: "108", label: "Ambulance", sub: "Medical emergencies", icon: Ambulance, color: "#F59E0B" },
];

export const SosModal = ({ open, onClose }) => {
  const [busy, setBusy] = useState(false);
  const [coords, setCoords] = useState("");

  const copyCoords = async () => {
    setBusy(true);
    try {
      const [lat, lng] = await getPosition();
      const text = `My live location: ${lat.toFixed(6)}, ${lng.toFixed(6)} https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
      await copyText(text);
      setCoords(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      toast.success("Live coordinates copied to clipboard");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} testId="sos-modal" width="max-w-md" title="Emergency SOS" subtitle="Tap a number to call immediately." icon={<div className="grid h-10 w-10 place-items-center rounded-xl bg-red-500/15 text-red-400"><ShieldAlert size={20} /></div>}>
      <div className="space-y-2.5">
        {LINES.map(({ num, label, sub, icon: Icon, color }) => (
          <a key={num} href={`tel:${num}`} data-testid={`sos-call-${num}`}
            className="group flex items-center gap-4 rounded-2xl border border-[#1E293B] bg-white/[0.02] p-4 transition-[border-color,background-color,transform] hover:-translate-y-0.5"
            style={{ "--c": color }}>
            <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: `${color}22`, color }}><Icon size={20} /></span>
            <div className="flex-1">
              <div className="text-sm font-semibold text-white">{label}</div>
              <div className="text-xs text-slate-500">{sub}</div>
            </div>
            <span className="font-display text-2xl font-bold tabular-nums" style={{ color }}>{num}</span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/5 text-slate-300 transition-colors group-hover:bg-white/10"><Phone size={15} /></span>
          </a>
        ))}
      </div>
      <button onClick={copyCoords} disabled={busy} data-testid="sos-copy-coords-btn"
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-sky-500/50 bg-sky-500/10 py-3 text-sm font-bold text-sky-300 transition-[background-color] hover:bg-sky-500/20 disabled:opacity-60">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Copy size={16} />} Copy My Live Coordinates
      </button>
      {coords && <p className="mt-2 text-center font-mono text-xs text-slate-400" data-testid="sos-coords-text">{coords}</p>}
    </Modal>
  );
};

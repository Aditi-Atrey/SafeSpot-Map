import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { LocateFixed, Loader2, MousePointerClick } from "lucide-react";
import { Header } from "../components/safespot/Header";
import { Sidebar } from "../components/safespot/Sidebar";
import { MapView } from "../components/safespot/MapView";
import { SpotDetail } from "../components/safespot/SpotDetail";
import { ReportModal } from "../components/safespot/ReportModal";
import { SosModal } from "../components/safespot/SosModal";
import { CATEGORIES, NAGPUR, api, geocode, getPosition } from "../lib/safespot";

const isMobile = () => window.innerWidth < 768;
const dist = ([a, b], s) => (s.lat - a) ** 2 + ((s.lng - b) * Math.cos((a * Math.PI) / 180)) ** 2;

export default function MapPage() {
  const [spots, setSpots] = useState([]);
  const [voted, setVoted] = useState(new Set());
  const [category, setCategory] = useState("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [map, setMap] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [picked, setPicked] = useState(null);
  const [sosOpen, setSosOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userPos, setUserPos] = useState(null);
  const [locating, setLocating] = useState(false);
  const [voting, setVoting] = useState(false);
  const [searching, setSearching] = useState(false);
  const [place, setPlace] = useState(null);

  useEffect(() => {
    api.list().then(setSpots).catch(() => toast.error("Could not load SafeSpots"));
    api.myVotes().then((ids) => setVoted(new Set(ids))).catch(() => {});
  }, []);

  useEffect(() => {
    if (!map) return;
    getPosition()
      .then((pos) => {
        setUserPos(pos);
        map.flyTo(pos, 14, { duration: 1.6 });
      })
      .catch(() => {});
  }, [map]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return spots.filter((s) =>
      (category === "all" || s.category === category) &&
      (!verifiedOnly || s.verified) &&
      (!q || [s.name, s.description, CATEGORIES[s.category].label, ...s.tags].join(" ").toLowerCase().includes(q))
    ).sort((x, y) => dist(userPos || NAGPUR, x) - dist(userPos || NAGPUR, y));
  }, [spots, category, verifiedOnly, query, userPos]);

  const selected = spots.find((s) => s.id === selectedId);

  const select = useCallback((s) => {
    setSelectedId(s.id);
    if (isMobile()) setDrawerOpen(false);
    map?.flyTo([s.lat, s.lng], 16, { duration: 1.1 });
  }, [map]);

  const onSearch = async () => {
    const q = query.trim();
    if (!q) return;
    const ql = q.toLowerCase();
    const named = filtered.find((s) => [s.name, ...s.tags].join(" ").toLowerCase().includes(ql));
    if (named) return select(named);
    setSearching(true);
    try {
      const hit = await geocode(q);
      if (!hit) return toast("Couldn't find that place. Try a city, landmark or address.");
      const [s, n, w, e] = hit.bbox;
      setSelectedId(null);
      setPlace(hit);
      setQuery("");
      if (isMobile()) setDrawerOpen(false);
      map?.flyToBounds([[s, w], [n, e]], { maxZoom: 16, duration: 1.4 });
      toast.success(hit.name.split(",").slice(0, 3).join(","));
    } catch (e) {
      toast.error(e.message || "Place search failed");
    } finally {
      setSearching(false);
    }
  };

  const onMapClick = useCallback((coords) => {
    setPicked(coords);
    setReportOpen(true);
  }, []);

  const openReport = () => {
    const c = map?.getCenter();
    setPicked(c ? [c.lat, c.lng] : NAGPUR);
    setReportOpen(true);
  };

  const closeReport = () => {
    setReportOpen(false);
    setPicked(null);
  };

  const onLocated = (pos) => {
    setPicked(pos);
    setUserPos(pos);
    map?.flyTo(pos, 16, { duration: 1.1 });
  };

  const nearMe = async () => {
    setLocating(true);
    try {
      const pos = await getPosition();
      setUserPos(pos);
      map?.flyTo(pos, 15, { duration: 1.1 });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLocating(false);
    }
  };

  const confirm = async () => {
    setVoting(true);
    try {
      const updated = await api.confirm(selected.id);
      setSpots((p) => p.map((s) => (s.id === updated.id ? updated : s)));
      setVoted((p) => new Set(p).add(updated.id));
      toast.success(updated.verified && !selected.verified ? "Thanks! This spot is now community verified." : "Thanks for confirming this spot is safe");
    } catch (e) {
      if (e.response?.status === 409) {
        setVoted((p) => new Set(p).add(selected.id));
        toast("You've already confirmed this spot");
      } else toast.error("Could not record your confirmation");
    } finally {
      setVoting(false);
    }
  };

  const onCreated = (spot) => {
    setSpots((p) => [spot, ...p]);
    closeReport();
    setCategory("all");
    setVerifiedOnly(false);
    setQuery("");
    select(spot);
  };

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#0B1120] text-white" data-testid="map-page">
      <Header query={query} setQuery={setQuery} onSearch={onSearch} searching={searching} onReport={openReport} onSos={() => setSosOpen(true)} />
      <div className="relative flex min-h-0 flex-1">
        <Sidebar
          spots={filtered} total={spots.length} selectedId={selectedId} onSelect={select}
          filters={{ category, setCategory, verifiedOnly, setVerifiedOnly }}
          open={drawerOpen} setOpen={setDrawerOpen} query={query} setQuery={setQuery} onSearch={onSearch} searching={searching}
        />
        <main className="relative min-w-0 flex-1">
          <MapView spots={filtered} selectedId={selectedId} onSelect={select} onReady={setMap} onMapClick={onMapClick} userPos={userPos} place={place} picked={picked} />
          <button onClick={nearMe} data-testid="near-me-btn"
            className="glass absolute right-[10px] top-[92px] z-[1000] flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-sky-300 transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-white/10">
            {locating ? <Loader2 size={15} className="animate-spin" /> : <LocateFixed size={15} />} Near Me
          </button>
          <div className="glass pointer-events-none absolute bottom-6 right-5 z-[1000] hidden items-center gap-2 rounded-full px-4 py-2 text-xs text-slate-300 md:flex" data-testid="map-hint">
            <MousePointerClick size={14} className="text-emerald-400" /> Click anywhere on the map to report a SafeSpot
          </div>
          {selected && <SpotDetail spot={selected} voted={voted.has(selected.id)} voting={voting} onConfirm={confirm} onClose={() => setSelectedId(null)} />}
        </main>
      </div>
      <ReportModal open={reportOpen} coords={picked} onPick={setPicked} onLocated={onLocated} onClose={closeReport} onCreated={onCreated} />
      <SosModal open={sosOpen} onClose={() => setSosOpen(false)} />
    </div>
  );
}

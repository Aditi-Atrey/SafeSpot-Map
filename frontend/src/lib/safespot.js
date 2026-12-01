import axios from "axios";
import { Shield, TrainFront, House } from "lucide-react";

export const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
export const NAGPUR = [21.055, 79.058];
export const VERIFY_THRESHOLD = 20;

export const CATEGORIES = {
  safe_space: { label: "Safe Spaces", short: "Safe Space", color: "#10B981", icon: Shield },
  transit: { label: "Well-Lit Transit", short: "Transit Stop", color: "#3B82F6", icon: TrainFront },
  shelter: { label: "Emergency Shelters", short: "Shelter", color: "#F59E0B", icon: House },
};

export const FEATURE_TAGS = [
  "24/7 Security", "Well-Lit", "CCTV", "Step-Free Access", "Helpdesk",
  "Wheelchair Accessible", "Women Help Desk", "First Aid",
];

export const getDeviceId = () => {
  let id = localStorage.getItem("safespot_device");
  if (!id) {
    id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem("safespot_device", id);
  }
  return id;
};

export const api = {
  list: () => axios.get(`${API}/spots`).then((r) => r.data),
  create: (body) => axios.post(`${API}/spots`, body).then((r) => r.data),
  confirm: (id) => axios.post(`${API}/spots/${id}/confirm`, { device_id: getDeviceId() }).then((r) => r.data),
  myVotes: () => axios.get(`${API}/votes/${getDeviceId()}`).then((r) => r.data),
};

export const getPosition = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("Geolocation is not supported on this device"));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve([p.coords.latitude, p.coords.longitude]),
      () => reject(new Error("Location access was denied or unavailable")),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

export const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
};

export const geocode = async (q) => {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { headers: { "Accept-Language": navigator.language || "en" } });
  if (!res.ok) throw new Error("Place search is unavailable right now");
  const [hit] = await res.json();
  return hit ? { lat: +hit.lat, lng: +hit.lon, name: hit.display_name, bbox: hit.boundingbox.map(Number) } : null;
};

export const safetyScore = (spot) => Math.round(spot.rating * 20);

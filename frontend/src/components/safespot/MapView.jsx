import { useEffect } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, ZoomControl, useMap, useMapEvents } from "react-leaflet";
import { CATEGORIES, NAGPUR } from "../../lib/safespot";

const iconCache = {};
const pinIcon = (category, selected, verified) => {
  const key = `${category}-${selected}-${verified}`;
  if (!iconCache[key]) {
    const { color, icon: Icon } = CATEGORIES[category];
    const svg = renderToStaticMarkup(<Icon size={15} color="#fff" strokeWidth={2.5} />);
    iconCache[key] = L.divIcon({
      className: "ss-pin-wrap",
      html: `<div class="ss-pin ${selected ? "is-selected" : ""} ${verified ? "" : "is-unverified"}" style="--c:${color}"><span class="ss-pulse"></span><span class="ss-core">${svg}</span></div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });
  }
  return iconCache[key];
};

const userIcon = L.divIcon({ className: "ss-pin-wrap", html: '<div class="ss-user"><span></span></div>', iconSize: [22, 22], iconAnchor: [11, 11] });

const placeIcon = L.divIcon({ className: "ss-pin-wrap", html: '<div class="ss-place"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });

const pickedIcon = L.divIcon({ className: "ss-pin-wrap", html: '<div class="ss-picked"><span></span></div>', iconSize: [30, 30], iconAnchor: [15, 15] });

const MapBridge = ({ onReady, onMapClick }) => {
  const map = useMap();
  useEffect(() => onReady(map), [map, onReady]);
  useMapEvents({ click: (e) => onMapClick([e.latlng.lat, e.latlng.lng]) });
  return null;
};

export const MapView = ({ spots, selectedId, onSelect, onReady, onMapClick, userPos, place, picked }) => (
  <div className="h-full w-full" data-testid="map-canvas">
  <MapContainer center={NAGPUR} zoom={12} zoomControl={false} className="h-full w-full">
    <TileLayer
      url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
      attribution="Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors"
      maxNativeZoom={16}
      maxZoom={19}
    />
    <TileLayer
      url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
      maxNativeZoom={16}
      maxZoom={19}
    />
    <ZoomControl position="topright" />
    <MapBridge onReady={onReady} onMapClick={onMapClick} />
    {spots.map((s) => (
      <Marker
        key={s.id}
        position={[s.lat, s.lng]}
        icon={pinIcon(s.category, s.id === selectedId, s.verified)}
        zIndexOffset={s.id === selectedId ? 1000 : 0}
        eventHandlers={{ click: () => onSelect(s) }}
        title={s.name}
      />
    ))}
    {userPos && <Marker position={userPos} icon={userIcon} title="You are here" />}
    {picked && <Marker position={picked} icon={pickedIcon} zIndexOffset={2000} interactive={false} />}
    {place && <Marker position={[place.lat, place.lng]} icon={placeIcon} title={place.name} />}
  </MapContainer>
  </div>
);

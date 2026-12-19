import { MapContainer, TileLayer, Marker, useMapEvents, useMap, ScaleControl } from 'react-leaflet';
import { useEffect, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const pinIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
});

function ClickWatcher({ onPick }) {
  useMapEvents({ click(e) { onPick && onPick(e.latlng.lat, e.latlng.lng); } });
  return null;
}

function Recenter({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.setView([center.lat, center.lng]); }, [center?.lat, center?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

// Map picker for hospital setup: click or drag the marker to choose lat/lng.
export default function MapPicker({ lat, lng, onPick, height = '320px' }) {
  const [center, setCenter] = useState(
    lat != null && lng != null ? [lat, lng] : [16.8524, 74.5815]
  );
  const [err, setErr] = useState('');

  useEffect(() => {
    if (lat != null && lng != null) setCenter([lat, lng]);
  }, [lat, lng]);

  const useMyLocation = () => {
    if (!('geolocation' in navigator)) { setErr('Geolocation not supported'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => { onPick(pos.coords.latitude, pos.coords.longitude); setCenter([pos.coords.latitude, pos.coords.longitude]); },
      () => { setErr('Could not read your location. Please tap the map.'); },
      { timeout: 10000 }
    );
  };

  return (
    <div>
      <MapContainer center={center} zoom={13} style={{ height }} className="rounded-xl border border-gray-300">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <ScaleControl position="bottomleft" imperial={false} />
        <ClickWatcher onPick={(la, ln) => onPick(la, ln)} />
        <Recenter center={{ lat: center[0], lng: center[1] }} />
        {lat != null && lng != null && (
          <Marker
            position={[lat, lng]}
            icon={pinIcon}
            draggable
            eventHandlers={{ dragend: (e) => onPick(e.target.getLatLng().lat, e.target.getLatLng().lng) }}
          />
        )}
      </MapContainer>
      <div className="flex flex-wrap items-center gap-2 mt-2">
        <button type="button" onClick={useMyLocation} className="px-3 py-2 min-h-tap rounded bg-primary text-white font-semibold text-sm">
          📍 Use my current location
        </button>
        {lat != null && <span className="text-sm text-gray-700">📍 {lat.toFixed(5)}, {lng.toFixed(5)}</span>}
        {err && <span className="text-sm text-red-700" role="alert">{err}</span>}
      </div>
    </div>
  );
}

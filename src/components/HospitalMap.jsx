import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const hospitalIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
});
const hospitalIconFar = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-grey.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
});

// Read-only hospital map with all registered hospitals + the user's blue dot.
export default function HospitalMap({ hospitals = [], userPos, center = [16.8524, 74.5815], zoom = 12, onSelect, selectedId, height = '420px' }) {
  return (
    <MapContainer center={center} zoom={zoom} style={{ height }} className="rounded-xl border border-gray-300">
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      {userPos && (
        <CircleMarker
          center={[userPos.lat, userPos.lng]}
          radius={10}
          pathOptions={{ color: '#1d4ed8', fillColor: '#3b82f6', fillOpacity: 0.9, weight: 2 }}
        >
          <Popup>You are here</Popup>
        </CircleMarker>
      )}
      {hospitals.filter((h) => h.lat != null && h.lng != null).map((h) => (
        <Marker
          key={h.id}
          position={[h.lat, h.lng]}
          icon={h.nearby ? hospitalIcon : hospitalIconFar}
          eventHandlers={{ click: () => onSelect && onSelect(h) }}
        >
          <Popup>
            <strong>{h.name}</strong><br />
            {h.address}<br />
            {h.distanceKm != null && <>{h.distanceKm.toFixed(1)} km · </>}{h.id}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

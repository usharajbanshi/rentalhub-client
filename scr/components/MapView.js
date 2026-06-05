import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix leaflet marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom colored marker
const createCustomIcon = (color = '#4F46E5') => L.divIcon({
  className: 'custom-marker',
  html: `
    <div style="
      background: ${color};
      width: 36px;
      height: 36px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    "></div>
  `,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

const MapView = ({ listings, height = '500px' }) => {
  const defaultCenter = [27.7172, 85.3240]; // Kathmandu

  return (
    <div style={{ height, width: '100%', borderRadius: '16px', overflow: 'hidden' }}>
      <MapContainer
        center={defaultCenter}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {listings.map(listing => (
          <Marker
            key={listing._id}
            position={[
              listing.coordinates?.lat || 27.7172,
              listing.coordinates?.lng || 85.3240
            ]}
            icon={createCustomIcon()}
          >
            <Popup maxWidth={280}>
              <div style={{ padding: '8px', minWidth: '220px' }}>
                {/* Image */}
                <div style={{
                  height: '120px',
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  borderRadius: '10px',
                  marginBottom: '10px',
                  overflow: 'hidden'
                }}>
                  {listing.images?.length > 0 ? (
                    <img
                      src={listing.images[0]}
                      alt={listing.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                      <span style={{ fontSize: '40px', opacity: 0.5 }}>🏠</span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <h3 style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 'bold', color: '#1e293b' }}>
                  {listing.title}
                </h3>
                <p style={{ margin: '0 0 4px', fontSize: '13px', color: '#64748b' }}>
                  📍 {listing.location}
                </p>
                <p style={{ margin: '0 0 10px', fontSize: '13px', color: '#64748b' }}>
                  ⭐ {listing.averageRating || 'New'} · {listing.category?.icon} {listing.category?.name}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#4f46e5' }}>
                    Rs. {listing.pricePerDay}<span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 'normal' }}>/day</span>
                  </span>
                  
                    href={`/listings/${listing._id}`}
                    style={{
                      background: '#4f46e5',
                      color: 'white',
                      padding: '6px 14px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      textDecoration: 'none',
                      fontWeight: '600'
                    }}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
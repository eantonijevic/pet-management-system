import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { MapPin, Calendar, Eye } from 'lucide-react';
import { format } from 'date-fns';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import Button from '../common/Button';

// Fix for default marker icons in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

/**
 * FlyerMap Component
 * Displays flyers with coordinates on an interactive map
 * 
 * @param {Array} flyers - Array of flyer objects (only those with lat/lng will be shown)
 * @param {Function} onFlyerSelect - Callback when a flyer marker is clicked (receives flyerId)
 */
const FlyerMap = ({ flyers, onFlyerSelect }) => {
  // Filter flyers that have coordinates
  const mappableFlyers = flyers.filter(
    flyer => flyer.latitude != null && flyer.longitude != null
  );

  // Default center to first mappable flyer or world center
  const center = mappableFlyers.length > 0 
    ? [mappableFlyers[0].latitude, mappableFlyers[0].longitude]
    : [20, 0]; // World center view

  // Adjust zoom based on flyers
  const zoom = mappableFlyers.length > 0 ? 10 : 2;

  // Get appropriate marker color based on flyer type
  const getMarkerIcon = (flyerType) => {
    const iconUrl = flyerType === 'LOST'
      ? 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png' // Red for LOST
      : 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png'; // Blue for ADOPTION

    return new L.Icon({
      iconUrl,
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800';
      case 'RESOLVED':
        return 'bg-blue-100 text-blue-800';
      case 'CLOSED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="h-[600px] w-full rounded-lg overflow-hidden shadow-md relative">
      {mappableFlyers.length === 0 && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white shadow-lg rounded-lg p-4 z-[1000] pointer-events-none border border-gray-200">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-gray-700">No flyers with location data</p>
              <p className="text-xs text-gray-500">Flyers need coordinates to appear on the map</p>
            </div>
          </div>
        </div>
      )}
      <MapContainer center={center} zoom={zoom} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Flyer markers */}
        {mappableFlyers.map((flyer) => (
          <Marker 
            key={flyer.id} 
            position={[flyer.latitude, flyer.longitude]}
            icon={getMarkerIcon(flyer.type)}
            eventHandlers={{
              click: () => onFlyerSelect && onFlyerSelect(flyer.id)
            }}
          >
            <Popup>
              <div className="p-2 min-w-[250px]">
                {/* Image */}
                {flyer.imageUrls && flyer.imageUrls.length > 0 && (
                  <div className="mb-3 rounded-lg overflow-hidden">
                    <img
                      src={
                        flyer.imageUrls[0].startsWith('data:') ||
                        flyer.imageUrls[0].startsWith('blob:') ||
                        flyer.imageUrls[0].startsWith('http') 
                          ? flyer.imageUrls[0] 
                          : `http://localhost:8080${flyer.imageUrls[0]}`
                      }
                      alt={flyer.title}
                      className="w-full h-32 object-cover"
                    />
                  </div>
                )}

                <h3 className="font-semibold text-lg mb-2">{flyer.title}</h3>
                
                {/* Type and Status Badges */}
                <div className="flex gap-2 mb-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    flyer.type === 'LOST' 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {flyer.type}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(flyer.status)}`}>
                    {flyer.status}
                  </span>
                </div>

                {/* Pet Info */}
                {flyer.petType && (
                  <div className="text-sm text-gray-700 mb-2">
                    <span className="font-medium">{flyer.petType}</span>
                    {flyer.breed && <span> • {flyer.breed}</span>}
                    {flyer.age && <span> • {flyer.age} years</span>}
                  </div>
                )}

                {/* Location */}
                <div className="flex items-start gap-2 text-sm text-gray-600 mb-2">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span className="line-clamp-2">{flyer.location}</span>
                </div>

                {/* Last Seen Date (for LOST flyers) */}
                {flyer.type === 'LOST' && flyer.lastSeenDate && (
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                    <Calendar className="w-4 h-4" />
                    <span>Last seen: {format(new Date(flyer.lastSeenDate), 'MMM d, yyyy')}</span>
                  </div>
                )}

                {/* View Details Button */}
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onFlyerSelect && onFlyerSelect(flyer.id)}
                  className="w-full mt-2"
                >
                  <Eye className="w-4 h-4 mr-1" />
                  View Details
                </Button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white shadow-lg rounded-lg p-3 z-[1000] border border-gray-200">
        <p className="text-xs font-semibold text-gray-700 mb-2">Map Legend</p>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>Lost Pet</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Adoption</span>
          </div>
        </div>
        {mappableFlyers.length > 0 && (
          <p className="text-xs text-gray-500 mt-2">
            Showing {mappableFlyers.length} of {flyers.length} flyers
          </p>
        )}
      </div>
    </div>
  );
};

export default FlyerMap;

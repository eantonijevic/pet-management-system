import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, MapPin, List, Map } from 'lucide-react';
import { ClinicList, ClinicFilters, ClinicMap } from '../components/clinics';
import DonationModal from '../components/donations/DonationModal';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { clinicService } from '../services/clinicService';
import { useAuth } from '../context/AuthContext';

const Clinics = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    radius: '',
    availability: ''
  });
  const [pagination, setPagination] = useState({
    page: 0,
    size: 6,
    totalPages: 0,
    totalElements: 0
  });
  const [donationModal, setDonationModal] = useState({
    isOpen: false,
    clinic: null
  });
  const [userLocation, setUserLocation] = useState(null);
  const [isNearbySearch, setIsNearbySearch] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
  const [showOnlyMyClinics, setShowOnlyMyClinics] = useState(user?.role === 'VETERINARIAN');
  const [manualLocation, setManualLocation] = useState('');
  const [geocoding, setGeocoding] = useState(false);

  useEffect(() => {
    fetchClinics();
  }, [pagination.page, filters, isNearbySearch, userLocation, showOnlyMyClinics]);

  const getUserLocation = () => {
    setLoadingLocation(true);
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      setLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        setUserLocation(location);
        setIsNearbySearch(true);
        setPagination(prev => ({ ...prev, page: 0 }));
        setLoadingLocation(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('Unable to get your location. Please enable location services.');
        setLoadingLocation(false);
      }
    );
  };

  const clearNearbySearch = () => {
    setIsNearbySearch(false);
    setUserLocation(null);
    setManualLocation('');
    setPagination(prev => ({ ...prev, page: 0 }));
  };

  const handleManualLocation = async (e) => {
    e.preventDefault();
    if (!manualLocation.trim()) {
      alert('Please enter a location');
      return;
    }

    setGeocoding(true);
    try {
      // Try progressively simpler search terms if the exact address doesn't work
      const searchTerms = generateSearchFallbacks(manualLocation);
      let foundLocation = null;

      for (const term of searchTerms) {
        try {
          // Use OpenStreetMap Nominatim for geocoding (free, no API key)
          const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(term)}&limit=1`,
            {
              headers: {
                'User-Agent': 'Pet Management System (https://github.com/yourrepo)'
              }
            }
          );
          const data = await response.json();
          
          if (data && data.length > 0) {
            foundLocation = {
              latitude: parseFloat(data[0].lat),
              longitude: parseFloat(data[0].lon),
              displayName: data[0].display_name
            };
            break; // Found a match, stop trying
          }
        } catch (err) {
          console.warn(`Failed to geocode term: ${term}`, err);
          continue; // Try next fallback
        }
      }

      if (foundLocation) {
        setUserLocation(foundLocation);
        setIsNearbySearch(true);
        setPagination(prev => ({ ...prev, page: 0 }));
      } else {
        alert('Location not found. Please try:\n• A simpler address (e.g., "Monroe 3555, Buenos Aires")\n• Just the city name\n• A landmark or neighborhood');
      }
    } catch (error) {
      console.error('Error geocoding location:', error);
      alert('Failed to find location. Please try again.');
    } finally {
      setGeocoding(false);
    }
  };

  // Generate fallback search terms by progressively simplifying the address
  const generateSearchFallbacks = (address) => {
    const fallbacks = [address]; // Start with original

    // Remove postal code patterns (e.g., C1430BKC, 1234, etc.)
    let simplified = address.replace(/,?\s*[A-Z]?\d{4,5}[A-Z]{0,3}\b/gi, '');
    if (simplified !== address) fallbacks.push(simplified.trim());

    // Replace "Cdad. Autónoma de" or similar with just the city name
    simplified = simplified.replace(/Cdad\.\s*Autónoma\s*de\s*/gi, '');
    if (simplified !== fallbacks[fallbacks.length - 1]) fallbacks.push(simplified.trim());

    // Remove "CABA" if present
    simplified = simplified.replace(/,?\s*CABA\s*/gi, '');
    if (simplified !== fallbacks[fallbacks.length - 1]) fallbacks.push(simplified.trim());

    // Try just the street address and city (remove everything after second comma)
    const parts = address.split(',');
    if (parts.length >= 2) {
      // Try street + city only
      const streetAndCity = `${parts[0].trim()}, ${parts[parts.length - 1].trim()}`;
      if (!fallbacks.includes(streetAndCity)) fallbacks.push(streetAndCity);
    }

    // Try just the last part (usually the city)
    if (parts.length > 1) {
      const lastPart = parts[parts.length - 1].trim()
        .replace(/Cdad\.\s*Autónoma\s*de\s*/gi, '')
        .replace(/,?\s*[A-Z]?\d{4,5}[A-Z]{0,3}\b/gi, '')
        .replace(/CABA/gi, '')
        .trim();
      if (lastPart && !fallbacks.includes(lastPart)) {
        fallbacks.push(lastPart);
      }
    }

    return fallbacks.filter(term => term.length > 0);
  };

  const fetchClinics = async () => {
    setLoading(true);
    try {
      let response;
      
      // If veterinarian wants to see only their clinics
      if (showOnlyMyClinics && user?.role === 'VETERINARIAN') {
        response = await clinicService.getMyClinics();
        // getMyClinics returns array, not paginated
        setClinics(response || []);
        setPagination(prev => ({
          ...prev,
          totalPages: 1,
          totalElements: response?.length || 0
        }));
      } else if (isNearbySearch && userLocation) {
        // Use nearby search with user's location
        const radiusKm = filters.radius && filters.radius !== '' ? parseFloat(filters.radius) : 50;
        const params = {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          radiusKm: radiusKm
        };
        response = await clinicService.getNearby(params.latitude, params.longitude, params.radiusKm);
        // getNearby returns array, not paginated, so wrap it
        setClinics(response || []);
        setPagination(prev => ({
          ...prev,
          totalPages: 1,
          totalElements: response?.length || 0
        }));
      } else {
        // Regular search
        const params = {
          page: pagination.page,
          size: pagination.size,
          name: searchTerm,
          ...filters
        };
        response = await clinicService.getAllClinics(params);
        setClinics(response.content || []);
        setPagination(prev => ({
          ...prev,
          totalPages: response.totalPages || 0,
          totalElements: response.totalElements || 0
        }));
      }
    } catch (error) {
      console.error('Error fetching clinics:', error);
      setClinics([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 0 }));
    fetchClinics();
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 0 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewClinic = (clinicId) => {
    navigate(`/clinics/${clinicId}`);
  };

  const handleDonate = (clinic) => {
    setDonationModal({ isOpen: true, clinic });
  };

  const handleDonationSuccess = () => {
    // Optionally refetch clinics or show a success message
    alert('Thank you for your donation!');
  };

  const isVeterinarian = user?.role === 'VETERINARIAN';

  if (loading && clinics.length === 0) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Veterinary Clinics</h1>
          <p className="text-gray-600 mt-1">
            {showOnlyMyClinics && isVeterinarian 
              ? 'Manage your registered clinics' 
              : 'Find nearby veterinary clinics and support them'}
          </p>
        </div>
        {isVeterinarian && (
          <div className="flex gap-3">
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => {
                  setShowOnlyMyClinics(true);
                  setIsNearbySearch(false);
                  setPagination(prev => ({ ...prev, page: 0 }));
                }}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  showOnlyMyClinics
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                My Clinics
              </button>
              <button
                onClick={() => {
                  setShowOnlyMyClinics(false);
                  setPagination(prev => ({ ...prev, page: 0 }));
                }}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  !showOnlyMyClinics
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                All Clinics
              </button>
            </div>
            <Button
              variant="primary"
              onClick={() => navigate('/clinics/register')}
            >
              <Plus className="w-5 h-5 mr-2" />
              Register Clinic
            </Button>
          </div>
        )}
      </div>

      {/* Search and Filter Section */}
      {!showOnlyMyClinics && (
        <div className="card mb-6">
          {/* Search Bar */}
          <div className="flex flex-col lg:flex-row gap-3 mb-4">
            <div className="flex-1">
              <FormInput
                name="search"
                placeholder="Search clinics by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
                containerClassName="mb-0"
              />
            </div>
            <Button onClick={handleSearch} variant="primary" className="lg:w-auto">
              <Search className="w-5 h-5 mr-2" />
              Search
            </Button>
          </div>

          {/* Location Options */}
          <div className="border-t pt-4">
            <p className="text-sm font-medium text-gray-700 mb-3">Find clinics near you:</p>
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Browser Location Button */}
              <Button
                type="button"
                variant={isNearbySearch && !manualLocation ? 'success' : 'outline'}
                onClick={getUserLocation}
                disabled={loadingLocation || (isNearbySearch && !manualLocation)}
                className="flex-1 sm:flex-none"
              >
                <MapPin className="w-4 h-4 mr-2" />
                {loadingLocation ? 'Getting Location...' : 'Use My Location'}
              </Button>

              {/* Manual Location Input */}
              <div className="flex-1 flex gap-2">
                <div className="flex-1">
                  <FormInput
                    name="manualLocation"
                    placeholder="Or enter city, address, postal code..."
                    value={manualLocation}
                    onChange={(e) => setManualLocation(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleManualLocation(e)}
                    disabled={geocoding}
                    containerClassName="mb-0"
                  />
                </div>
                <Button 
                  onClick={handleManualLocation}
                  variant="outline"
                  disabled={geocoding || !manualLocation.trim()}
                >
                  {geocoding ? 'Finding...' : 'Find'}
                </Button>
              </div>

              {/* Clear Location Button */}
              {isNearbySearch && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearNearbySearch}
                  className="sm:w-auto"
                >
                  Clear
                </Button>
              )}
            </div>

            {/* Location Status */}
            {isNearbySearch && userLocation && (
              <div className="mt-3 flex items-center gap-2 text-sm text-green-600 bg-green-50 px-3 py-2 rounded">
                <MapPin className="w-4 h-4" />
                <span>Showing clinics near {manualLocation || 'your location'}</span>
              </div>
            )}
          </div>

          {/* View Toggle */}
          <div className="border-t pt-4 mt-4 flex justify-between items-center">
            <p className="text-sm text-gray-600">
              {clinics.length > 0 ? `${clinics.length} clinic${clinics.length !== 1 ? 's' : ''} found` : 'Search for clinics'}
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={viewMode === 'list' ? 'primary' : 'outline'}
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4 mr-1" />
                List
              </Button>
              <Button
                type="button"
                size="sm"
                variant={viewMode === 'map' ? 'primary' : 'outline'}
                onClick={() => setViewMode('map')}
              >
                <Map className="w-4 h-4 mr-1" />
                Map
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className={`grid grid-cols-1 ${showOnlyMyClinics ? 'lg:grid-cols-1' : 'lg:grid-cols-4'} gap-6`}>
        {/* Filters Sidebar - Only show when viewing all clinics */}
        {!showOnlyMyClinics && (
          <div className="lg:col-span-1">
            <ClinicFilters filters={filters} onFilterChange={handleFilterChange} />
          </div>
        )}

        {/* Clinics List */}
        <div className={showOnlyMyClinics ? 'lg:col-span-1' : 'lg:col-span-3'}>
          {loading ? (
            <LoadingSpinner />
          ) : (
            <>
              {viewMode === 'map' ? (
                <ClinicMap
                  clinics={clinics}
                  userLocation={userLocation}
                  onClinicSelect={handleViewClinic}
                />
              ) : (
                <>
                  <ClinicList
                    clinics={clinics}
                    onView={handleViewClinic}
                    onDonate={handleDonate}
                    currentUser={user}
                  />

                  {/* Pagination */}
                  {!isNearbySearch && !showOnlyMyClinics && pagination.totalPages > 1 && (
                    <div className="mt-8">
                      <Pagination
                        currentPage={pagination.page}
                        totalPages={pagination.totalPages}
                        onPageChange={handlePageChange}
                      />
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Donation Modal */}
      <DonationModal
        isOpen={donationModal.isOpen}
        onClose={() => setDonationModal({ isOpen: false, clinic: null })}
        clinic={donationModal.clinic}
        onSuccess={handleDonationSuccess}
      />
    </div>
  );
};

export default Clinics;

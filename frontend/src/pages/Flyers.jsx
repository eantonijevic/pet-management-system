import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Map, List } from 'lucide-react';
import FlyerCard from '../components/flyers/FlyerCard';
import FlyerFilters from '../components/flyers/FlyerFilters';
import FlyerForm from '../components/flyers/FlyerForm';
import FlyerMap from '../components/flyers/FlyerMap';
import ContactFlyerModal from '../components/flyers/ContactFlyerModal';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import SearchBar from '../components/common/SearchBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Pagination from '../components/common/Pagination';
import toast from 'react-hot-toast';
import flyerService from '../services/flyerService';
import { useAuth } from '../context/AuthContext';

const Flyers = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [flyers, setFlyers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    type: '',
    status: 'ACTIVE',
    petType: ''
  });
  
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedFlyer, setSelectedFlyer] = useState(null);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [showOnlyMyFlyers, setShowOnlyMyFlyers] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'

  useEffect(() => {
    fetchFlyers();
  }, [searchQuery, filters, currentPage, showOnlyMyFlyers]);

  const fetchFlyers = async () => {
    try {
      setIsLoading(true);
      let response;
      let allFlyers = [];
      
      if (showOnlyMyFlyers) {
        // Fetch only user's flyers with filters
        const params = {
          page: currentPage - 1,
          size: 6,
          status: filters.status
        };
        response = await flyerService.getMyFlyers(params);
        allFlyers = response.content || [];
        
        // Apply client-side filtering for search, type, and petType
        if (searchQuery || filters.type || filters.petType) {
          allFlyers = allFlyers.filter(flyer => {
            const matchesSearch = !searchQuery || 
              flyer.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
              flyer.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
              flyer.breed?.toLowerCase().includes(searchQuery.toLowerCase()) ||
              flyer.location?.toLowerCase().includes(searchQuery.toLowerCase());
            
            const matchesType = !filters.type || flyer.type === filters.type;
            const matchesPetType = !filters.petType || flyer.petType === filters.petType;
            
            return matchesSearch && matchesType && matchesPetType;
          });
        }
      } else {
        // Fetch all flyers with search and filters
        const params = {
          page: currentPage - 1,
          size: 6,
          search: searchQuery,
          ...filters
        };
        response = await flyerService.searchFlyers(params);
        allFlyers = response.content || [];
      }
      
      setFlyers(allFlyers);
      setTotalPages(response.totalPages || 1);
    } catch (error) {
      console.error('Failed to load flyers:', error);
      toast.error('Failed to load flyers');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const handleCreateFlyer = async (flyerData) => {
    try {
      await flyerService.createFlyer(flyerData);
      toast.success('Flyer created successfully');
      setIsCreateModalOpen(false);
      fetchFlyers();
    } catch (error) {
      console.error('Failed to create flyer:', error);
      toast.error('Failed to create flyer');
    }
  };

  const handleViewFlyer = (flyerId) => {
    navigate(`/flyers/${flyerId}`);
  };

  const handleContactFlyer = (flyer) => {
    setSelectedFlyer(flyer);
    setIsContactModalOpen(true);
  };

  const handleFlyerSelect = (flyerId) => {
    navigate(`/flyers/${flyerId}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Lost & Found Flyers</h1>
          <p className="text-gray-600 mt-1">
            {showOnlyMyFlyers 
              ? 'Manage your posted flyers' 
              : 'Help reunite pets with their families'}
          </p>
        </div>
        {user && (
          <div className="flex gap-3">
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => {
                  setShowOnlyMyFlyers(true);
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  showOnlyMyFlyers
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                My Flyers
              </button>
              <button
                onClick={() => {
                  setShowOnlyMyFlyers(false);
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  !showOnlyMyFlyers
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                All Flyers
              </button>
            </div>
            <Button
              variant="primary"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Flyer
            </Button>
          </div>
        )}
      </div>

      {/* Search and View Toggle */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchBar
            value={searchQuery}
            onChange={handleSearch}
            placeholder="Search flyers by title, breed, or location..."
          />
        </div>
        <div className="flex border border-gray-300 rounded-lg overflow-hidden h-10">
          <button
            onClick={() => setViewMode('list')}
            className={`px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
              viewMode === 'list'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <List className="w-4 h-4" />
            List
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2 ${
              viewMode === 'map'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Map className="w-4 h-4" />
            Map
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <FlyerFilters filters={filters} onFilterChange={handleFilterChange} />
        </div>

        {/* Flyers Grid or Map */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <LoadingSpinner size="lg" />
            </div>
          ) : flyers.length === 0 ? (
            <EmptyState
              icon={Search}
              message={showOnlyMyFlyers ? "You haven't created any flyers yet" : "No flyers found"}
              description={
                showOnlyMyFlyers
                  ? "Start by creating your first flyer to help find lost pets or promote adoptions"
                  : searchQuery || filters.type || filters.status || filters.petType
                  ? "Try adjusting your search or filters"
                  : "Be the first to create a flyer"
              }
            />
          ) : viewMode === 'map' ? (
            <FlyerMap
              flyers={flyers}
              onFlyerSelect={handleFlyerSelect}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {flyers.map((flyer) => (
                  <FlyerCard
                    key={flyer.id}
                    flyer={flyer}
                    onView={handleViewFlyer}
                    onContact={handleContactFlyer}
                    currentUserId={user?.id}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex justify-center">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Create Flyer Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Flyer"
        size="lg"
      >
        <FlyerForm
          onSubmit={handleCreateFlyer}
          onCancel={() => setIsCreateModalOpen(false)}
        />
      </Modal>

      {/* Contact Modal */}
      {selectedFlyer && (
        <ContactFlyerModal
          flyer={selectedFlyer}
          isOpen={isContactModalOpen}
          onClose={() => {
            setIsContactModalOpen(false);
            setSelectedFlyer(null);
          }}
        />
      )}
    </div>
  );
};

export default Flyers;

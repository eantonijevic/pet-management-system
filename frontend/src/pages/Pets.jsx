import React, { useState, useEffect } from 'react';
import { Plus, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import petService from '../services/petService';
import { PetList, PetForm } from '../components/pets';
import { 
  Button, 
  Modal, 
  LoadingSpinner, 
  SearchBar, 
  ConfirmDialog,
  Badge,
  FormSelect
} from '../components/common';

const Pets = () => {
  const [pets, setPets] = useState([]);
  const [filteredPets, setFilteredPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [petToDelete, setPetToDelete] = useState(null);
  const [isFoundConfirmOpen, setIsFoundConfirmOpen] = useState(false);
  const [petToMarkFound, setPetToMarkFound] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPets();
  }, []);

  useEffect(() => {
    filterPets();
  }, [pets, searchQuery, filterType, filterStatus]);

  const fetchPets = async () => {
    try {
      setLoading(true);
      const response = await petService.getMyPets();
      // Backend returns paginated response, extract content array
      setPets(response.data.content || []);
    } catch (error) {
      console.error('Failed to load pets:', error);
      toast.error('Failed to load pets');
      setPets([]); // Ensure pets is always an array
    } finally {
      setLoading(false);
    }
  };

  const filterPets = () => {
    let filtered = [...pets];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(pet =>
        pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pet.breed.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Type filter
    if (filterType !== 'ALL') {
      filtered = filtered.filter(pet => pet.type === filterType);
    }

    // Status filter
    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(pet => 
        filterStatus === 'LOST' ? pet.isLost : !pet.isLost
      );
    }

    setFilteredPets(filtered);
  };

  const handleAddPet = () => {
    setSelectedPet(null);
    setIsModalOpen(true);
  };

  const handleEditPet = (pet) => {
    setSelectedPet(pet);
    setIsModalOpen(true);
  };

  const handleSavePet = async (petData) => {
    try {
      setSubmitting(true);
      if (selectedPet) {
        await petService.updatePet(selectedPet.id, petData);
        toast.success('Pet updated successfully');
      } else {
        await petService.createPet(petData);
        toast.success('Pet added successfully');
      }
      setIsModalOpen(false);
      setSelectedPet(null);
      fetchPets();
    } catch (error) {
      console.error('Failed to save pet:', error);
      toast.error(error.response?.data?.message || 'Failed to save pet');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteClick = (petId) => {
    setPetToDelete(petId);
    setIsConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await petService.deletePet(petToDelete);
      toast.success('Pet deleted successfully');
      setIsConfirmOpen(false);
      setPetToDelete(null);
      fetchPets();
    } catch (error) {
      console.error('Failed to delete pet:', error);
      toast.error('Failed to delete pet');
    }
  };

  const handleMarkLost = async (petId) => {
    try {
      await petService.markAsLost(petId);
      toast.success('Pet marked as lost. A flyer has been automatically created!', {
        duration: 5000,
      });
      fetchPets();
    } catch (error) {
      console.error('Failed to mark pet as lost:', error);
      toast.error(error.response?.data?.message || 'Failed to mark pet as lost');
    }
  };

  const handleMarkFound = (petId) => {
    setPetToMarkFound(petId);
    setIsFoundConfirmOpen(true);
  };

  const confirmMarkFound = async () => {
    try {
      await petService.markAsFound(petToMarkFound);
      toast.success('Great news! Pet marked as found 🎉');
      setIsFoundConfirmOpen(false);
      setPetToMarkFound(null);
      fetchPets();
    } catch (error) {
      console.error('Failed to mark pet as found:', error);
      toast.error('Failed to mark pet as found');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading your pets..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Pets</h1>
          <p className="text-gray-600 mt-1">
            Manage your pets and mark them as lost to generate flyers automatically
          </p>
        </div>
        <Button onClick={handleAddPet}>
          <Plus className="h-5 w-5 mr-2" />
          Add Pet
        </Button>
      </div>

      {/* Stats */}
      {pets.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-primary-600">{pets.length}</div>
            <div className="text-sm text-gray-600">Total Pets</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-green-600">
              {pets.filter(p => !p.isLost).length}
            </div>
            <div className="text-sm text-gray-600">Safe</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-red-600">
              {pets.filter(p => p.isLost).length}
            </div>
            <div className="text-sm text-gray-600">Lost</div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <SearchBar
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or breed..."
            />
          </div>
          
          <div className="flex gap-3">
            <FormSelect
              name="filterType"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Types' },
                { value: 'DOG', label: 'Dogs' },
                { value: 'CAT', label: 'Cats' },
                { value: 'BIRD', label: 'Birds' },
                { value: 'OTHER', label: 'Other' }
              ]}
              className="w-40"
            />

            <FormSelect
              name="filterStatus"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              options={[
                { value: 'ALL', label: 'All Status' },
                { value: 'SAFE', label: 'Safe' },
                { value: 'LOST', label: 'Lost' }
              ]}
              className="w-40"
            />
          </div>
        </div>

        {/* Active Filters */}
        {(filterType !== 'ALL' || filterStatus !== 'ALL' || searchQuery) && (
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            <span className="text-sm text-gray-600">Active filters:</span>
            {searchQuery && (
              <Badge variant="primary">Search: {searchQuery}</Badge>
            )}
            {filterType !== 'ALL' && (
              <Badge variant="info">{filterType}</Badge>
            )}
            {filterStatus !== 'ALL' && (
              <Badge variant={filterStatus === 'LOST' ? 'danger' : 'success'}>
                {filterStatus}
              </Badge>
            )}
            <button
              onClick={() => {
                setSearchQuery('');
                setFilterType('ALL');
                setFilterStatus('ALL');
              }}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Pet List */}
      <PetList
        pets={filteredPets}
        onEdit={handleEditPet}
        onDelete={handleDeleteClick}
        onMarkLost={handleMarkLost}
        onMarkFound={handleMarkFound}
        emptyAction={
          searchQuery || filterType !== 'ALL' || filterStatus !== 'ALL' ? (
            <Button 
              onClick={() => {
                setSearchQuery('');
                setFilterType('ALL');
                setFilterStatus('ALL');
              }}
            >
              Clear Filters
            </Button>
          ) : (
            <Button onClick={handleAddPet}>
              <Plus className="h-5 w-5 mr-2" />
              Add Your First Pet
            </Button>
          )
        }
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedPet(null);
        }}
        title={selectedPet ? 'Edit Pet' : 'Add New Pet'}
        size="lg"
      >
        <PetForm
          initialData={selectedPet}
          onSubmit={handleSavePet}
          onCancel={() => {
            setIsModalOpen(false);
            setSelectedPet(null);
          }}
          loading={submitting}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => {
          setIsConfirmOpen(false);
          setPetToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Pet"
        message="Are you sure you want to delete this pet? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />

      {/* Mark as Found Confirmation */}
      <ConfirmDialog
        isOpen={isFoundConfirmOpen}
        onClose={() => {
          setIsFoundConfirmOpen(false);
          setPetToMarkFound(null);
        }}
        onConfirm={confirmMarkFound}
        title="Mark Pet as Found"
        message="Great news! Marking this pet as found will also resolve any associated flyers. Are you sure you want to continue?"
        confirmText="Mark as Found"
        variant="success"
      />
    </div>
  );
};

export default Pets;

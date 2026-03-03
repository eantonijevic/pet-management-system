import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, Heart, TrendingUp, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { donationService } from '../services/donationService';
import { clinicService } from '../services/clinicService';
import DonationList from '../components/donations/DonationList';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const Donations = () => {
  const navigate = useNavigate();
  const { user, isVeterinarian } = useAuth();

  const [donations, setDonations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDonations, setTotalDonations] = useState(0);
  const [clinics, setClinics] = useState([]);
  const [selectedClinicId, setSelectedClinicId] = useState('all'); // 'all' or specific clinic ID
  const [showAllDonations, setShowAllDonations] = useState(false); // false = active (completed), true = all

  useEffect(() => {
    if (isVeterinarian) {
      fetchClinicInfo();
    } else {
      fetchDonations();
    }
  }, [isVeterinarian]);

  useEffect(() => {
    if (!isVeterinarian || (isVeterinarian && clinics.length > 0)) {
      fetchDonations();
    }
  }, [currentPage, clinics, selectedClinicId]);

  const fetchDonations = async () => {
    try {
      setIsLoading(true);

      if (isVeterinarian && clinics.length > 0) {
        if (selectedClinicId === 'all') {
          // Fetch donations from all clinics and merge them
          const allDonationsPromises = clinics.map(clinic =>
            donationService.getClinicDonations(clinic.id, currentPage - 1, 50)
          );
          
          const allResponses = await Promise.all(allDonationsPromises);
          
          // Merge all donations and sort by date
          const mergedDonations = allResponses
            .flatMap(response => response.content || [])
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          
          setDonations(mergedDonations);
          setTotalPages(allResponses[0]?.totalPages || 1);
        } else {
          // Fetch donations for selected clinic only
          const response = await donationService.getClinicDonations(
            selectedClinicId,
            currentPage - 1,
            9
          );
          setDonations(response.content || []);
          setTotalPages(response.totalPages || 1);
        }
      } else if (!isVeterinarian) {
        // Fetch donations made by the user
        const response = await donationService.getMyDonations(currentPage - 1, 9);
        setDonations(response.content || []);
        setTotalPages(response.totalPages || 1);
      }
    } catch (error) {
      console.error('Failed to load donations:', error);
      toast.error('Failed to load donations');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchClinicInfo = async () => {
    try {
      const fetchedClinics = await clinicService.getMyClinics();
      if (fetchedClinics && fetchedClinics.length > 0) {
        setClinics(fetchedClinics);
        updateTotalDonations(fetchedClinics, 'all');
      }
    } catch (error) {
      console.error('Failed to load clinic info:', error);
    }
  };

  const updateTotalDonations = async (clinicList, clinicId) => {
    try {
      if (clinicId === 'all') {
        // Calculate total across all clinics
        const totalPromises = clinicList.map(clinic =>
          donationService.getTotalDonations(clinic.id)
        );
        const totals = await Promise.all(totalPromises);
        const aggregateTotal = totals.reduce((sum, response) => {
          const amount = response?.total || 0;
          return sum + amount;
        }, 0);
        setTotalDonations(aggregateTotal);
      } else {
        // Get total for selected clinic only
        const response = await donationService.getTotalDonations(clinicId);
        setTotalDonations(response?.total || 0);
      }
    } catch (error) {
      console.error('Failed to load donation totals:', error);
    }
  };

  const handleClinicChange = (clinicId) => {
    setSelectedClinicId(clinicId);
    setCurrentPage(1);
    updateTotalDonations(clinics, clinicId);
  };

  const getSelectedClinicName = () => {
    if (selectedClinicId === 'all') return 'All Clinics';
    const clinic = clinics.find(c => c.id === parseInt(selectedClinicId));
    return clinic?.name || 'Unknown';
  };

  const getFilteredDonations = () => {
    if (!isVeterinarian) return donations;
    
    if (showAllDonations) {
      // Show all donations (COMPLETED, PENDING, FAILED)
      return donations;
    } else {
      // Show only COMPLETED donations
      return donations.filter(d => d.status === 'COMPLETED');
    }
  };

  const getCompletedDonationsCount = () => {
    return donations.filter(d => d.status === 'COMPLETED').length;
  };

  const getAllDonationsCount = () => {
    return donations.length;
  };

  const filteredDonations = getFilteredDonations();

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(amount);
  };

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <p className="text-gray-600">Please log in to view donations.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Heart className="w-8 h-8 text-red-500" />
              {isVeterinarian ? 'Donations Received' : 'My Donations'}
            </h1>
            <p className="text-gray-600 mt-1">
              {isVeterinarian
                ? 'Donations supporting your veterinary clinics'
                : 'Your contribution history to veterinary clinics'}
            </p>
          </div>
          {!isVeterinarian && (
            <Button
              variant="primary"
              onClick={() => navigate('/clinics')}
              className="flex items-center gap-2"
            >
              <Building2 className="w-4 h-4" />
              Browse Clinics
            </Button>
          )}
        </div>

        {/* Clinic Selector for Veterinarians */}
        {isVeterinarian && clinics.length > 1 && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Clinic
            </label>
            <select
              value={selectedClinicId}
              onChange={(e) => handleClinicChange(e.target.value)}
              className="block w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="all">All Clinics ({clinics.length})</option>
              {clinics.map(clinic => (
                <option key={clinic.id} value={clinic.id}>
                  {clinic.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Statistics Cards for Veterinarians */}
        {isVeterinarian && clinics.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Clinic Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-3 rounded-full">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    {selectedClinicId === 'all' ? 'Total Clinics' : 'Viewing'}
                  </p>
                  <p className="text-xl font-bold text-gray-900">
                    {selectedClinicId === 'all' ? clinics.length : getSelectedClinicName()}
                  </p>
                  {selectedClinicId === 'all' && clinics.length === 1 && (
                    <p className="text-xs text-gray-500 mt-1">{clinics[0].name}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Total Donations */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-3 rounded-full">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Donations</p>
                  <p className="text-xl font-bold text-gray-900">
                    {formatCurrency(totalDonations)}
                  </p>
                  {selectedClinicId === 'all' && clinics.length > 1 && (
                    <p className="text-xs text-gray-500 mt-1">Across {clinics.length} clinics</p>
                  )}
                </div>
              </div>
            </div>

            {/* Donations Count */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-3">
                <div className="bg-purple-100 p-3 rounded-full">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Donations Received</p>
                  <p className="text-xl font-bold text-gray-900">{donations.length}</p>
                  {selectedClinicId === 'all' && (
                    <p className="text-xs text-gray-500 mt-1">All clinics combined</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Donations List */}
      {isVeterinarian && clinics.length === 0 ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <Building2 className="w-12 h-12 text-yellow-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Clinic Registered
          </h3>
          <p className="text-gray-600 mb-4">
            You need to register a clinic to receive donations.
          </p>
          <Button
            variant="primary"
            onClick={() => navigate('/clinics')}
          >
            Register Clinic
          </Button>
        </div>
      ) : (
        <>
          {/* Toggle for Active/All Donations (only for vets) */}
          {isVeterinarian && (
            <div className="flex items-center justify-between mb-6">
              <div className="flex gap-2">
                <button
                  onClick={() => setShowAllDonations(false)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    !showAllDonations
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Active ({getCompletedDonationsCount()})
                </button>
                <button
                  onClick={() => setShowAllDonations(true)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    showAllDonations
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  All Donations ({getAllDonationsCount()})
                </button>
              </div>
            </div>
          )}

          <DonationList
            donations={filteredDonations}
            isLoading={isLoading}
            showClinicInfo={!isVeterinarian || selectedClinicId === 'all'}
            showDonorInfo={isVeterinarian}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
};

export default Donations;

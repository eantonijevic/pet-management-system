import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, Phone, Mail, DollarSign, Calendar, Users, ArrowLeft, Edit, Trash2, BarChart3, Plus, Minus } from 'lucide-react';
import DonationModal from '../components/donations/DonationModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { clinicService } from '../services/clinicService';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ClinicDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [donationModal, setDonationModal] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  useEffect(() => {
    fetchClinic();
  }, [id]);

  const fetchClinic = async () => {
    setLoading(true);
    try {
      const data = await clinicService.getClinicById(id);
      setClinic(data);
    } catch (error) {
      console.error('Error fetching clinic:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDonate = () => {
    setDonationModal(true);
  };

  const handleDonationSuccess = () => {
    alert('Thank you for your donation!');
    // Optionally refetch clinic to update balance
    fetchClinic();
  };

  const handleEdit = () => {
    navigate(`/clinics/${id}/edit`);
  };

  const handleDelete = async () => {
    try {
      await clinicService.deleteClinic(id);
      toast.success('Clinic deleted successfully');
      navigate('/clinics');
    } catch (error) {
      console.error('Error deleting clinic:', error);
      toast.error('Failed to delete clinic');
    }
  };

  const handleAvailabilityChange = async (change) => {
    try {
      const updatedClinic = await clinicService.updateAvailability(id, change);
      setClinic(updatedClinic);
      toast.success(`Available slots ${change > 0 ? 'increased' : 'decreased'} successfully`);
    } catch (error) {
      console.error('Error updating availability:', error);
      toast.error(error.response?.data?.message || 'Failed to update availability');
    }
  };

  const getAvailabilityColor = () => {
    const percentage = clinic.totalSlots > 0 
      ? (clinic.availableSlots / clinic.totalSlots) * 100 
      : 0;
    if (percentage > 50) return 'success';
    if (percentage > 20) return 'warning';
    return 'error';
  };

  const isOwner = user?.id === clinic?.veterinarianId;

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!clinic) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <p className="text-center text-gray-600">Clinic not found</p>
          <div className="mt-4 text-center">
            <Button onClick={() => navigate('/clinics')}>
              Back to Clinics
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <Button
        variant="secondary"
        onClick={() => navigate('/clinics')}
        className="mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Clinics
      </Button>

      {/* Main Content */}
      <Card>
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {clinic.name}
            </h1>
            {clinic.veterinarianName && (
              <p className="text-lg text-gray-600">
                Registered by: Dr. {clinic.veterinarianName}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Badge variant={getAvailabilityColor()}>
              {clinic.availableSlots} of {clinic.totalSlots} Available
            </Badge>
          </div>
        </div>

        {/* Description */}
        {clinic.description && (
          <div className="mb-6 pb-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">About</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{clinic.description}</p>
          </div>
        )}

        {/* Contact Information */}
        <div className="mb-6 pb-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-900">Address</p>
                <p className="text-gray-600">{clinic.address}</p>
                {clinic.latitude && clinic.longitude && (
                  <p className="text-sm text-gray-500 mt-1">
                    Coordinates: {clinic.latitude}, {clinic.longitude}
                  </p>
                )}
              </div>
            </div>

            {clinic.phoneNumber && (
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">Phone</p>
                  <a 
                    href={`tel:${clinic.phoneNumber}`}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    {clinic.phoneNumber}
                  </a>
                </div>
              </div>
            )}

            {clinic.email && (
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div>
                  <p className="font-medium text-gray-900">Email</p>
                  <a 
                    href={`mailto:${clinic.email}`}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    {clinic.email}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Availability */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Pet Capacity</h2>
          <p className="text-sm text-gray-600 mb-4">
            This clinic can shelter up to {clinic.totalSlots} pets at a time. Each pet being held for adoption occupies one slot.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Capacity</p>
                <p className="text-xl font-semibold text-gray-900">{clinic.totalSlots} pets</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <Calendar className="w-6 h-6 text-green-600" />
              <div className="flex-1">
                <p className="text-sm text-gray-600">Available Now</p>
                <div className="flex items-center gap-3">
                  <p className="text-xl font-semibold text-gray-900">{clinic.availableSlots} spaces</p>
                  {isOwner && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAvailabilityChange(1)}
                        disabled={clinic.availableSlots >= clinic.totalSlots}
                        className="p-1.5 rounded-lg bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-sm"
                        title="Increase available slots"
                      >
                        <Plus className="w-5 h-5 text-white" />
                      </button>
                      <button
                        onClick={() => handleAvailabilityChange(-1)}
                        disabled={clinic.availableSlots === 0}
                        className="p-1.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-sm"
                        title="Decrease available slots"
                      >
                        <Minus className="w-5 h-5 text-white" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-6 border-t">
          {isOwner ? (
            <>
              <Button
                variant="secondary"
                onClick={() => navigate(`/clinics/${id}/statistics`)}
                className="flex-1"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                View Statistics
              </Button>
              <Button
                variant="primary"
                onClick={handleEdit}
                className="flex-1"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Clinic
              </Button>
              <Button
                variant="danger"
                onClick={() => setIsDeleteConfirmOpen(true)}
                className="flex-1"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Clinic
              </Button>
            </>
          ) : (
            <Button
              variant="success"
              onClick={handleDonate}
              className="flex-1"
            >
              <DollarSign className="w-5 h-5 mr-2" />
              Donate to This Clinic
            </Button>
          )}
        </div>
      </Card>

      {/* Donation Modal */}
      <DonationModal
        isOpen={donationModal}
        onClose={() => setDonationModal(false)}
        clinic={clinic}
        onSuccess={handleDonationSuccess}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete Clinic"
        message={`Are you sure you want to delete "${clinic?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        confirmVariant="danger"
      />
    </div>
  );
};

export default ClinicDetail;

import { useState, useEffect } from 'react';
import FormInput from '../common/FormInput';
import FormTextarea from '../common/FormTextarea';
import Button from '../common/Button';

const ClinicForm = ({ clinic, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    latitude: '',
    longitude: '',
    phoneNumber: '',
    email: '',
    totalSlots: '',
    availableSlots: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (clinic) {
      setFormData({
        name: clinic.name || '',
        description: clinic.description || '',
        address: clinic.address || '',
        latitude: clinic.latitude || '',
        longitude: clinic.longitude || '',
        phoneNumber: clinic.phoneNumber || '',
        email: clinic.email || '',
        totalSlots: clinic.totalSlots || '',
        availableSlots: clinic.availableSlots || ''
      });
    }
  }, [clinic]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const totalSlots = formData.totalSlots ? parseInt(formData.totalSlots) : 0;
    const availableSlots = formData.availableSlots ? parseInt(formData.availableSlots) : 0;
    
    // Validate available slots
    if (availableSlots > totalSlots) {
      setError('Available slots cannot exceed total slots');
      return;
    }
    
    setIsSubmitting(true);

    try {
      const submitData = {
        ...formData,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
        totalSlots,
        availableSlots
      };

      await onSubmit(submitData);
    } catch (error) {
      console.error('Form submission error:', error);
      setError(error.response?.data?.message || 'An error occurred while saving the clinic');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}
      
      {/* Basic Info */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
        <div className="space-y-4">
          <FormInput
            label="Clinic Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="e.g., Happy Paws Veterinary Clinic"
          />

          <FormTextarea
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            placeholder="Describe your clinic's services..."
          />
        </div>
      </div>

      {/* Location */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Location</h3>
        
        {/* Helper note for coordinates */}
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>💡 How to find coordinates:</strong> Open{' '}
            <a 
              href="https://www.google.com/maps" 
              target="_blank" 
              rel="noopener noreferrer"
              className="underline hover:text-blue-900 font-medium"
            >
              Google Maps
            </a>
            , search for your clinic's address, then <strong>right-click</strong> on the exact location. 
            The first option will show the coordinates (latitude, longitude) - click to copy them!
          </p>
        </div>
        
        <div className="space-y-4">
          <FormInput
            label="Address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            placeholder="123 Main Street, City, State ZIP"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="Latitude"
              name="latitude"
              type="number"
              step="any"
              min="-90"
              max="90"
              value={formData.latitude}
              onChange={handleChange}
              required
              placeholder="e.g., -34.4225 (between -90 and 90)"
            />

            <FormInput
              label="Longitude"
              name="longitude"
              type="number"
              step="any"
              min="-180"
              max="180"
              value={formData.longitude}
              onChange={handleChange}
              required
              placeholder="e.g., -58.8196 (between -180 and 180)"
            />
          </div>
        </div>
      </div>

      {/* Contact Info */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Phone Number"
            name="phoneNumber"
            type="tel"
            value={formData.phoneNumber}
            onChange={handleChange}
            placeholder="(123) 456-7890"
          />

          <FormInput
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="clinic@example.com"
          />
        </div>
      </div>

      {/* Availability */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Pet Capacity</h3>
        <p className="text-sm text-gray-600 mb-4">
          Slots represent how many pets your clinic can shelter at one time. Set your total capacity and how many are currently available.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Total Capacity"
            name="totalSlots"
            type="number"
            min="0"
            value={formData.totalSlots}
            onChange={handleChange}
            required
            placeholder="e.g., 20"
            helpText="Maximum number of pets your clinic can shelter"
          />

          <FormInput
            label="Currently Available"
            name="availableSlots"
            type="number"
            min="0"
            max={formData.totalSlots || undefined}
            value={formData.availableSlots}
            onChange={handleChange}
            required
            placeholder="e.g., 15"
            helpText={formData.totalSlots ? `How many spaces are open now (max ${formData.totalSlots})` : 'How many spaces are open now'}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4 border-t">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? 'Saving...' : clinic ? 'Update Clinic' : 'Create Clinic'}
        </Button>
      </div>
    </form>
  );
};

export default ClinicForm;

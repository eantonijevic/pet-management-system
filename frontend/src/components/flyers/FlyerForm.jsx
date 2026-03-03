import { useState, useEffect } from 'react';
import FormInput from '../common/FormInput';
import FormTextarea from '../common/FormTextarea';
import FormSelect from '../common/FormSelect';
import Button from '../common/Button';
import ImageUpload from '../common/ImageUpload';
import { fileService } from '../../services/fileService';
import { clinicService } from '../../services/clinicService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const FlyerForm = ({ flyer, onSubmit, onCancel }) => {
  const { isVeterinarian } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'LOST',
    petType: 'DOG',
    breed: '',
    petName: '',
    age: '',
    gender: 'MALE',
    location: '',
    latitude: '',
    longitude: '',
    imageUrls: [],
    clinicId: '',
    lastSeenDate: '',
    contactEmail: '',
    contactPhone: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clinics, setClinics] = useState([]);
  const [loadingClinics, setLoadingClinics] = useState(false);

  // Fetch veterinarian's own clinics (only for vets)
  useEffect(() => {
    if (!isVeterinarian) {
      return; // Skip if not a veterinarian
    }

    const fetchClinics = async () => {
      setLoadingClinics(true);
      try {
        const clinics = await clinicService.getMyClinics();
        setClinics(clinics || []);
      } catch (error) {
        console.error('Failed to fetch clinics:', error);
        toast.error('Failed to load your clinics');
      } finally {
        setLoadingClinics(false);
      }
    };

    fetchClinics();
  }, [isVeterinarian]);

  useEffect(() => {
    if (flyer) {
      setFormData({
        title: flyer.title || '',
        description: flyer.description || '',
        type: flyer.type || 'LOST',
        petType: flyer.petType || 'DOG',
        breed: flyer.breed || '',
        petName: flyer.petName || '',
        age: flyer.age || '',
        gender: flyer.gender || 'MALE',
        location: flyer.location || '',
        latitude: flyer.latitude || '',
        longitude: flyer.longitude || '',
        imageUrls: flyer.imageUrls || [],
        clinicId: flyer.clinicId || '',
        lastSeenDate: flyer.lastSeenDate ? flyer.lastSeenDate.split('T')[0] : '',
        contactEmail: flyer.contactEmail || '',
        contactPhone: flyer.contactPhone || ''
      });
    }
  }, [flyer]);

  // Auto-populate location from clinic when clinic is selected (vets only)
  useEffect(() => {
    if (formData.clinicId && formData.type === 'ADOPTION' && isVeterinarian) {
      const selectedClinic = clinics.find(c => c.id.toString() === formData.clinicId);
      if (selectedClinic) {
        setFormData(prev => ({
          ...prev,
          location: selectedClinic.address,
          latitude: selectedClinic.latitude?.toString() || '',
          longitude: selectedClinic.longitude?.toString() || ''
        }));
      }
    }
  }, [formData.clinicId, formData.type, clinics, isVeterinarian]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUpload = async (file) => {
    if (!file) {
      // Remove image
      setFormData(prev => ({
        ...prev,
        imageUrls: []
      }));
      return;
    }

    try {
      // Upload file to server
      const response = await fileService.uploadFile(file);
      const imageUrl = response.url || response.filePath;
      
      // Add to imageUrls array
      setFormData(prev => ({
        ...prev,
        imageUrls: [...prev.imageUrls, imageUrl]
      }));
      
      toast.success('Image uploaded successfully');
    } catch (error) {
      console.error('Failed to upload image:', error);
      toast.error('Failed to upload image');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Convert age to number if provided
      const submitData = {
        ...formData,
        age: formData.age ? parseInt(formData.age) : null,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
        clinicId: formData.clinicId ? parseInt(formData.clinicId) : null,
        // Convert date to datetime format for backend
        lastSeenDate: formData.lastSeenDate ? `${formData.lastSeenDate}T00:00:00` : null
      };

      await onSubmit(submitData);
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const flyerTypeOptions = [
    { value: 'LOST', label: 'Lost Pet' },
    { value: 'ADOPTION', label: 'Pet for Adoption' }
  ];

  const petTypeOptions = [
    { value: 'DOG', label: 'Dog' },
    { value: 'CAT', label: 'Cat' },
    { value: 'BIRD', label: 'Bird' },
    { value: 'OTHER', label: 'Other' }
  ];

  const genderOptions = [
    { value: 'MALE', label: 'Male' },
    { value: 'FEMALE', label: 'Female' },
    { value: 'UNKNOWN', label: 'Unknown' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
        <div className="space-y-4">
          <FormInput
            label="Title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="e.g., Lost Golden Retriever in Central Park"
          />

          <FormTextarea
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={4}
            placeholder="Provide detailed description..."
          />

          <FormSelect
            label="Flyer Type"
            name="type"
            value={formData.type}
            onChange={handleChange}
            required
            options={flyerTypeOptions}
          />
        </div>
      </div>

      {/* Pet Details */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Pet Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <FormSelect
              label="Pet Type"
              name="petType"
              value={formData.petType}
              onChange={handleChange}
              required
              options={petTypeOptions}
            />
          </div>

          <div>
            <FormSelect
              label="Gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
              options={genderOptions}
            />
          </div>

          <div>
            <FormInput
              label="Breed"
              name="breed"
              value={formData.breed}
              onChange={handleChange}
              placeholder="e.g., Golden Retriever"
            />
          </div>

          <div>
            <FormInput
              label="Age (years)"
              name="age"
              type="number"
              value={formData.age}
              onChange={handleChange}
              min="0"
              placeholder="e.g., 3"
            />
          </div>

          {formData.type === 'ADOPTION' && (
            <div className="md:col-span-2">
              <FormInput
                label="Pet Name (optional)"
                name="petName"
                value={formData.petName}
                onChange={handleChange}
                placeholder="e.g., Buddy"
                helpText="The actual name of the pet being offered for adoption"
              />
            </div>
          )}
        </div>
      </div>

      {/* Clinic Association (for adoption flyers - veterinarians only) */}
      {formData.type === 'ADOPTION' && isVeterinarian && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Clinic Association (Optional)</h3>
          <FormSelect
            label="Associated Clinic"
            name="clinicId"
            value={formData.clinicId}
            onChange={handleChange}
            options={[
              { value: '', label: 'No clinic (direct adoption)' },
              ...clinics.map(clinic => ({
                value: clinic.id.toString(),
                label: `${clinic.name} (${clinic.availableSlots} of ${clinic.totalSlots} available)`
              }))
            ]}
            disabled={loadingClinics}
            helpText="Select one of your clinics if this pet will be sheltered there. Creating this flyer will use one of the clinic's available pet spaces."
          />
        </div>
      )}

      {/* Location */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Location</h3>
        {formData.type === 'ADOPTION' && formData.clinicId && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              📍 Location is automatically set to the selected clinic's address
            </p>
          </div>
        )}
        <div className="space-y-4">
          <FormInput
            label="Location/Address"
            name="location"
            value={formData.location}
            onChange={handleChange}
            required
            placeholder="e.g., Central Park, New York, NY"
            disabled={formData.type === 'ADOPTION' && formData.clinicId}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="Latitude (optional)"
              name="latitude"
              type="number"
              step="any"
              value={formData.latitude}
              onChange={handleChange}
              placeholder="e.g., 40.7829"
              disabled={formData.type === 'ADOPTION' && formData.clinicId}
            />

            <FormInput
              label="Longitude (optional)"
              name="longitude"
              type="number"
              step="any"
              value={formData.longitude}
              onChange={handleChange}
              placeholder="e.g., -73.9654"
              disabled={formData.type === 'ADOPTION' && formData.clinicId}
            />
          </div>

          {formData.type === 'LOST' && (
            <FormInput
              label="Last Seen Date"
              name="lastSeenDate"
              type="date"
              value={formData.lastSeenDate}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
            />
          )}
        </div>
      </div>

      {/* Contact Info */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Contact Email"
            name="contactEmail"
            type="email"
            value={formData.contactEmail}
            onChange={handleChange}
            placeholder="your@email.com"
          />

          <FormInput
            label="Contact Phone"
            name="contactPhone"
            type="tel"
            value={formData.contactPhone}
            onChange={handleChange}
            placeholder="(123) 456-7890"
          />
        </div>
      </div>

      {/* Images */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Images</h3>
        <ImageUpload
          label="Upload Pet Image"
          onUpload={handleImageUpload}
          existingImage={formData.imageUrls[0]}
        />
        {formData.imageUrls.length > 0 && (
          <div className="mt-2">
            <p className="text-sm text-gray-600">Uploaded: {formData.imageUrls.length} image(s)</p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4 border-t">
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? 'Submitting...' : flyer ? 'Update Flyer' : 'Create Flyer'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default FlyerForm;

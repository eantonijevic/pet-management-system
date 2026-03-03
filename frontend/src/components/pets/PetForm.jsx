import React, { useState, useEffect } from 'react';
import { FormInput, FormTextarea, FormSelect, Button } from '../common';
import { fileService } from '../../services/fileService';
import toast from 'react-hot-toast';
import { Upload, X } from 'lucide-react';

/**
 * PetForm - Create/edit pet form
 * @param {Object} initialData - Initial pet data for editing
 * @param {function} onSubmit - Form submit handler
 * @param {function} onCancel - Cancel handler
 * @param {boolean} loading - Whether form is submitting
 */
const PetForm = ({ initialData, onSubmit, onCancel, loading = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'DOG',
    breed: '',
    age: '',
    gender: 'MALE',
    description: '',
    color: '',
    weight: '',
    microchipNumber: '',
    medicalHistory: '',
    imageUrl: ''
  });

  const [errors, setErrors] = useState({});
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    if (initialData) {
      // Convert null values to empty strings to avoid React warnings
      const cleanedData = {
        ...initialData,
        color: initialData.color || '',
        weight: initialData.weight || '',
        microchipNumber: initialData.microchipNumber || '',
        description: initialData.description || '',
        medicalHistory: initialData.medicalHistory || '',
        imageUrl: initialData.imageUrl || ''
      };
      setFormData(cleanedData);
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    try {
      setIsUploadingImage(true);
      const response = await fileService.uploadFile(file);
      const imageUrl = response.url || response.filePath;
      
      setFormData(prev => ({
        ...prev,
        imageUrl: imageUrl
      }));
      
      toast.success('Image uploaded successfully');
    } catch (error) {
      console.error('Failed to upload image:', error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setFormData(prev => ({
      ...prev,
      imageUrl: ''
    }));
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.name?.trim()) {
      newErrors.name = 'Pet name is required';
    }
    
    if (!formData.type) {
      newErrors.type = 'Pet type is required';
    }
    
    if (!formData.breed?.trim()) {
      newErrors.breed = 'Breed is required';
    }
    
    if (!formData.age || formData.age < 0) {
      newErrors.age = 'Valid age is required';
    }
    
    if (!formData.gender) {
      newErrors.gender = 'Gender is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      // Convert age and weight to numbers
      const submitData = {
        ...formData,
        age: parseInt(formData.age),
        weight: formData.weight ? parseFloat(formData.weight) : null
      };
      onSubmit(submitData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormInput
        label="Pet Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        error={errors.name}
        required
        placeholder="e.g., Max, Bella"
      />

      <div className="grid grid-cols-2 gap-4">
        <FormSelect
          label="Pet Type"
          name="type"
          value={formData.type}
          onChange={handleChange}
          error={errors.type}
          options={[
            { value: 'DOG', label: 'Dog' },
            { value: 'CAT', label: 'Cat' },
            { value: 'BIRD', label: 'Bird' },
            { value: 'OTHER', label: 'Other' }
          ]}
          required
        />

        <FormSelect
          label="Gender"
          name="gender"
          value={formData.gender}
          onChange={handleChange}
          error={errors.gender}
          options={[
            { value: 'MALE', label: 'Male' },
            { value: 'FEMALE', label: 'Female' }
          ]}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormInput
          label="Breed"
          name="breed"
          value={formData.breed}
          onChange={handleChange}
          error={errors.breed}
          required
          placeholder="e.g., Golden Retriever"
        />

        <FormInput
          label="Age (years)"
          name="age"
          type="number"
          value={formData.age}
          onChange={handleChange}
          error={errors.age}
          required
          min="0"
          step="1"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormInput
          label="Color"
          name="color"
          value={formData.color}
          onChange={handleChange}
          placeholder="e.g., Brown, White"
        />

        <FormInput
          label="Weight (kg)"
          name="weight"
          type="number"
          value={formData.weight}
          onChange={handleChange}
          min="0"
          step="0.1"
          placeholder="e.g., 15.5"
        />
      </div>

      <FormInput
        label="Microchip Number"
        name="microchipNumber"
        value={formData.microchipNumber}
        onChange={handleChange}
        placeholder="Optional"
      />

      <FormTextarea
        label="Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Tell us about your pet..."
        rows={3}
      />

      <FormTextarea
        label="Medical History"
        name="medicalHistory"
        value={formData.medicalHistory}
        onChange={handleChange}
        placeholder="Any medical conditions, vaccinations, etc."
        rows={3}
      />

      {/* Image Upload */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Pet Photo
        </label>
        
        {formData.imageUrl ? (
          <div className="relative inline-block">
            <img
              src={
                formData.imageUrl.startsWith('data:') || 
                formData.imageUrl.startsWith('blob:') || 
                formData.imageUrl.startsWith('http') 
                  ? formData.imageUrl 
                  : `http://localhost:8080${formData.imageUrl}`
              }
              alt="Pet preview"
              className="w-32 h-32 object-cover rounded-lg border-2 border-gray-300"
            />
            <button
              type="button"
              onClick={handleRemoveImage}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className="w-8 h-8 mb-2 text-gray-500" />
              <p className="mb-2 text-sm text-gray-500">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
            </div>
            <input
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleImageChange}
              disabled={isUploadingImage || loading}
            />
          </label>
        )}
        
        {isUploadingImage && (
          <p className="text-sm text-blue-600">Uploading image...</p>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          disabled={loading}
        >
          {loading ? 'Saving...' : (initialData?.id ? 'Update Pet' : 'Add Pet')}
        </Button>
      </div>
    </form>
  );
};

export default PetForm;

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ClinicForm } from '../components/clinics';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { clinicService } from '../services/clinicService';
import { useAuth } from '../context/AuthContext';

const RegisterClinic = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Check if user is a veterinarian
  const isVeterinarian = user?.role === 'VETERINARIAN';

  if (!isVeterinarian) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-6">
            Only veterinarians can register clinics. Please contact support if you believe this is an error.
          </p>
          <Button onClick={() => navigate('/clinics')}>
            Back to Clinics
          </Button>
        </Card>
      </div>
    );
  }

  const handleSubmit = async (clinicData) => {
    try {
      await clinicService.createClinic(clinicData);
      navigate('/clinics');
    } catch (error) {
      console.error('Error creating clinic:', error);
      alert('Failed to create clinic. Please try again.');
    }
  };

  const handleCancel = () => {
    navigate('/clinics');
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Back Button */}
      <Button
        variant="secondary"
        onClick={() => navigate('/clinics')}
        className="mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Clinics
      </Button>

      <Card>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Register Veterinary Clinic</h1>
        <ClinicForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </Card>
    </div>
  );
};

export default RegisterClinic;

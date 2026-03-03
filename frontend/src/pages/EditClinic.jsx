import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ClinicForm } from '../components/clinics';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { clinicService } from '../services/clinicService';
import { useAuth } from '../context/AuthContext';

const EditClinic = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClinic();
  }, [id]);

  const fetchClinic = async () => {
    setLoading(true);
    try {
      const data = await clinicService.getClinicById(id);
      
      // Check if user owns this clinic
      if (data.veterinarianId !== user?.id) {
        alert('You do not have permission to edit this clinic.');
        navigate('/clinics');
        return;
      }
      
      setClinic(data);
    } catch (error) {
      console.error('Error fetching clinic:', error);
      alert('Failed to load clinic. Please try again.');
      navigate('/clinics');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (clinicData) => {
    try {
      await clinicService.updateClinic(id, clinicData);
      navigate(`/clinics/${id}`);
    } catch (error) {
      console.error('Error updating clinic:', error);
      alert('Failed to update clinic. Please try again.');
    }
  };

  const handleCancel = () => {
    navigate(`/clinics/${id}`);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!clinic) {
    return (
      <div className="max-w-2xl mx-auto">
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
    <div className="max-w-3xl mx-auto">
      {/* Back Button */}
      <Button
        variant="secondary"
        onClick={() => navigate(`/clinics/${id}`)}
        className="mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Clinic
      </Button>

      <Card>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Clinic</h1>
        <ClinicForm
          clinic={clinic}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
        />
      </Card>
    </div>
  );
};

export default EditClinic;

import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PawPrint, User, Stethoscope } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const OAuth2RoleSelection = () => {
  const [selectedRole, setSelectedRole] = useState('USER');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { updateUser } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await api.post('/api/auth/oauth2/complete-registration', { role: selectedRole });
      
      // Update user role in localStorage and auth context
      const user = JSON.parse(localStorage.getItem('user'));
      if (user) {
        user.role = selectedRole;
        localStorage.setItem('user', JSON.stringify(user));
        updateUser(user); // Update auth context
      }

      toast.success('Account setup complete!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Failed to update role:', error);
      toast.error('Failed to complete registration. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const firstName = searchParams.get('firstName') || 'there';

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="card">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <PawPrint className="h-16 w-16 text-primary-600" />
          </div>

          {/* Title */}
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-2">
            Welcome, {firstName}!
          </h2>
          <p className="text-center text-gray-600 mb-8">
            Please select your account type to continue
          </p>

          {/* Role Selection Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Pet Owner Option */}
            <label
              className={`block p-6 border-2 rounded-lg cursor-pointer transition-all ${
                selectedRole === 'USER'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300'
              }`}
            >
              <input
                type="radio"
                name="role"
                value="USER"
                checked={selectedRole === 'USER'}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="sr-only"
              />
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      selectedRole === 'USER'
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    <User className="w-6 h-6" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">Pet Owner</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Post lost/found pet flyers, request adoptions, make donations, and connect with
                    veterinary clinics.
                  </p>
                </div>
              </div>
            </label>

            {/* Veterinarian Option */}
            <label
              className={`block p-6 border-2 rounded-lg cursor-pointer transition-all ${
                selectedRole === 'VETERINARIAN'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-primary-300'
              }`}
            >
              <input
                type="radio"
                name="role"
                value="VETERINARIAN"
                checked={selectedRole === 'VETERINARIAN'}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="sr-only"
              />
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      selectedRole === 'VETERINARIAN'
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    <Stethoscope className="w-6 h-6" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">Veterinarian</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Manage veterinary clinics, post adoption flyers, manage adoption requests, and
                    receive donations.
                  </p>
                </div>
              </div>
            </label>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
            >
              {isSubmitting ? 'Setting up...' : 'Continue'}
            </button>
          </form>

          {/* Info */}
          <p className="mt-6 text-center text-sm text-gray-500">
            You can change your account type later by contacting support.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OAuth2RoleSelection;

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import petService from '../services/petService';
import flyerService from '../services/flyerService';
import { donationService } from '../services/donationService';
import { User, Lock, MapPin, TrendingUp, Save, Camera, Trash2, AlertTriangle } from 'lucide-react';
import Button from '../components/common/Button';
import FormInput from '../components/common/FormInput';
import Tabs from '../components/common/Tabs';
import Card from '../components/common/Card';
import ConfirmDialog from '../components/common/ConfirmDialog';
import toast from 'react-hot-toast';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const LocationPicker = ({ position, onLocationChange }) => {
  const MapClickHandler = () => {
    useMapEvents({
      click: (e) => {
        onLocationChange(e.latlng);
      },
    });
    return null;
  };

  return (
    <MapContainer
      center={position}
      zoom={13}
      style={{ height: '300px', width: '100%', borderRadius: '0.5rem' }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {position && <Marker position={position} />}
      <MapClickHandler />
    </MapContainer>
  );
};

const Profile = () => {
  const { user: authUser, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  // Profile form state
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    address: '',
    latitude: null,
    longitude: null,
  });

  // Password form state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Location state
  const [mapPosition, setMapPosition] = useState([40.416775, -3.703790]); // Madrid default

  // Statistics
  const [stats, setStats] = useState({
    pets: 0,
    flyers: 0,
    donations: 0,
    totalDonated: 0,
  });

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const [profile, petsData, flyersData] = await Promise.all([
        authService.getProfile(),
        petService.getMyPets(),
        flyerService.getMyFlyers({ page: 0, size: 1000 }),
      ]);

      setProfileData({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        email: profile.email || '',
        phoneNumber: profile.phoneNumber || '',
        address: profile.address || '',
        latitude: profile.latitude,
        longitude: profile.longitude,
      });

      if (profile.latitude && profile.longitude) {
        setMapPosition([profile.latitude, profile.longitude]);
      }

      setStats({
        pets: petsData.data?.totalElements || 0,
        flyers: flyersData.totalElements || 0,
        donations: 0,
        totalDonated: 0,
      });

      // Fetch donation stats if available
      try {
        const donations = await donationService.getMyDonations(0, 1000);
        const completedDonations = donations.content?.filter(d => d.status === 'COMPLETED') || [];
        setStats(prev => ({
          ...prev,
          donations: completedDonations.length,
          totalDonated: completedDonations.reduce((sum, d) => sum + (d.amount || 0), 0),
        }));
      } catch (err) {
        // Donations endpoint might not exist
        console.log('Could not fetch donations');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleLocationChange = (latlng) => {
    setMapPosition([latlng.lat, latlng.lng]);
    setProfileData(prev => ({
      ...prev,
      latitude: latlng.lat,
      longitude: latlng.lng,
    }));
    toast.success('Location updated. Remember to save changes!');
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const updatedUser = await authService.updateProfile(profileData);
      updateUser(updatedUser);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    try {
      setSaving(true);
      await authService.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success('Password changed successfully');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setSaving(true);
      await authService.deleteAccount();
      toast.success('Account deleted successfully');
      logout();
      navigate('/');
    } catch (error) {
      console.error('Error deleting account:', error);
      toast.error(error.response?.data?.message || 'Failed to delete account');
    } finally {
      setSaving(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile Information', icon: User },
    { id: 'password', label: 'Change Password', icon: Lock },
    { id: 'location', label: 'Location', icon: MapPin },
    { id: 'stats', label: 'Statistics', icon: TrendingUp },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-600 mt-2">Manage your account settings and preferences</p>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      <div className="mt-6">
        {/* Profile Information Tab */}
        {activeTab === 'profile' && (
          <Card>
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  label="First Name"
                  name="firstName"
                  value={profileData.firstName}
                  onChange={handleProfileChange}
                  required
                />
                <FormInput
                  label="Last Name"
                  name="lastName"
                  value={profileData.lastName}
                  onChange={handleProfileChange}
                  required
                />
              </div>

              <FormInput
                label="Email"
                name="email"
                type="email"
                value={profileData.email}
                onChange={handleProfileChange}
                required
              />

              <FormInput
                label="Phone Number"
                name="phoneNumber"
                type="tel"
                value={profileData.phoneNumber}
                onChange={handleProfileChange}
                placeholder="+1234567890"
              />

              <FormInput
                label="Address"
                name="address"
                value={profileData.address}
                onChange={handleProfileChange}
                placeholder="123 Main St, City, Country"
              />

              <div className="flex justify-between items-center pt-4 border-t">
                <p className="text-sm text-gray-600">
                  Account created: {new Date(authUser?.createdAt || Date.now()).toLocaleDateString()}
                </p>
                <Button
                  type="submit"
                  disabled={saving}
                  icon={<Save className="w-4 h-4" />}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>

            {/* Account Management */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Account Management</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Manage your account settings and data
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="text-base font-semibold text-gray-900 mb-2">
                      Delete Account
                    </h4>
                    <p className="text-sm text-gray-600 mb-4 max-w-2xl">
                      Permanently delete your account and all associated data. This action cannot be 
                      reversed. All your pets, flyers, comments, and donations will be permanently removed.
                    </p>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => setIsDeleteDialogOpen(true)}
                  className="bg-white border-red-300 text-red-700 hover:bg-red-50 hover:border-red-400"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Account
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Change Password Tab */}
        {activeTab === 'password' && (
          <Card>
            <form onSubmit={handleChangePassword} className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-800">
                  For security reasons, make sure your password is at least 6 characters long and unique.
                </p>
              </div>

              <FormInput
                label="Current Password"
                name="currentPassword"
                type="password"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                required
              />

              <FormInput
                label="New Password"
                name="newPassword"
                type="password"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                required
                minLength={6}
              />

              <FormInput
                label="Confirm New Password"
                name="confirmPassword"
                type="password"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                required
                minLength={6}
              />

              <div className="flex justify-end pt-4 border-t">
                <Button
                  type="submit"
                  disabled={saving}
                  icon={<Lock className="w-4 h-4" />}
                >
                  {saving ? 'Changing...' : 'Change Password'}
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Location Tab */}
        {activeTab === 'location' && (
          <Card>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Update Your Location</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Click on the map to set your location. This helps us show you nearby pets and clinics.
                </p>
              </div>

              <LocationPicker
                position={mapPosition}
                onLocationChange={handleLocationChange}
              />

              {profileData.latitude && profileData.longitude && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">
                    <strong>Current Coordinates:</strong> {profileData.latitude.toFixed(6)}, {profileData.longitude.toFixed(6)}
                  </p>
                </div>
              )}

              <div className="flex justify-end pt-4 border-t">
                <Button
                  onClick={handleUpdateProfile}
                  disabled={saving}
                  icon={<Save className="w-4 h-4" />}
                >
                  {saving ? 'Saving...' : 'Save Location'}
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Statistics Tab */}
        {activeTab === 'stats' && (
          <Card>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Your Activity</h3>
                <p className="text-sm text-gray-600 mb-6">
                  Overview of your activity on the platform
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-blue-50 rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-600 font-medium">My Pets</p>
                      <p className="text-3xl font-bold text-blue-900 mt-1">{stats.pets}</p>
                    </div>
                    <div className="bg-blue-100 rounded-full p-3">
                      <User className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-600 font-medium">My Flyers</p>
                      <p className="text-3xl font-bold text-green-900 mt-1">{stats.flyers}</p>
                    </div>
                    <div className="bg-green-100 rounded-full p-3">
                      <MapPin className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-purple-600 font-medium">Donations Made</p>
                      <p className="text-3xl font-bold text-purple-900 mt-1">{stats.donations}</p>
                    </div>
                    <div className="bg-purple-100 rounded-full p-3">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-yellow-600 font-medium">Total Donated</p>
                      <p className="text-3xl font-bold text-yellow-900 mt-1">
                        ${stats.totalDonated.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-yellow-100 rounded-full p-3">
                      <span className="text-2xl">💰</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6 mt-6">
                <h4 className="font-semibold text-gray-900 mb-2">Account Information</h4>
                <div className="space-y-2 text-sm">
                  <p className="text-gray-600">
                    <strong>Role:</strong> {authUser?.role || 'User'}
                  </p>
                  <p className="text-gray-600">
                    <strong>Member Since:</strong> {new Date(authUser?.createdAt || Date.now()).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Delete Account Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Account"
        message="Are you absolutely sure you want to delete your account? This action cannot be undone and all your data will be permanently deleted."
        confirmText="Yes, Delete My Account"
        confirmVariant="danger"
      />
    </div>
  );
};

export default Profile;

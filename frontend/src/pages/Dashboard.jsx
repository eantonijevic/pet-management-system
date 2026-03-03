import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import petService from '../services/petService';
import { flyerService } from '../services/flyerService';
import { notificationService } from '../services/notificationService';
import { clinicService } from '../services/clinicService';
import { adoptionService } from '../services/adoptionService';
import { PawPrint, FileText, Bell, Heart, TrendingUp, Building2, Users, DollarSign } from 'lucide-react';

const Dashboard = () => {
  const { user, isVeterinarian } = useAuth();
  const [stats, setStats] = useState({
    pets: 0,
    lostPets: 0,
    clinics: 0,
    availableSlots: 0,
    flyers: 0,
    adoptionRequests: 0,
    notifications: 0,
  });
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      if (isVeterinarian) {
        // Fetch vet-specific data
        const [flyersData, notificationsData, unreadData, clinicsData, adoptionRequestsData] = await Promise.all([
          flyerService.getMyFlyers({ page: 0, size: 100, status: 'ACTIVE' }),
          notificationService.getNotifications(0, 5),
          notificationService.getUnreadCount(),
          clinicService.getMyClinics(),
          adoptionService.getReceivedRequests(0, 100),
        ]);

        const availableSlots = clinicsData.reduce((sum, clinic) => sum + (clinic.availableSlots || 0), 0);
        const pendingRequests = adoptionRequestsData.content?.filter(req => req.status === 'PENDING').length || 0;

        setStats({
          clinics: clinicsData.length || 0,
          availableSlots: availableSlots,
          flyers: flyersData.totalElements || 0,
          adoptionRequests: pendingRequests,
          notifications: unreadData.count || 0,
        });
      } else {
        // Fetch regular user data
        const [petsResponse, flyersData, notificationsData, unreadData] = await Promise.all([
          petService.getMyPets(),
          flyerService.getMyFlyers({ page: 0, size: 100, status: 'ACTIVE' }),
          notificationService.getNotifications(0, 5),
          notificationService.getUnreadCount(),
        ]);

        const petsData = petsResponse.data;
        const lostPetsCount = petsData.content?.filter(pet => pet.isLost).length || 0;

        setStats({
          pets: petsData.totalElements || 0,
          lostPets: lostPetsCount,
          flyers: flyersData.totalElements || 0,
          notifications: unreadData.count || 0,
        });
      }

      const notificationsData = await notificationService.getNotifications(0, 5);
      setRecentNotifications(notificationsData.content || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.firstName}!
        </h1>
        <p className="mt-2 text-gray-600">
          {isVeterinarian 
            ? "Here's an overview of your clinics and adoption requests."
            : "Here's what's happening with your pets today."}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isVeterinarian ? (
          <>
            <StatCard
              title="My Clinics"
              value={stats.clinics}
              icon={<Building2 className="h-8 w-8" />}
              link="/clinics"
              color="blue"
              description="Registered veterinary clinics"
            />
            <StatCard
              title="Available Slots"
              value={stats.availableSlots}
              icon={<Users className="h-8 w-8" />}
              link="/clinics"
              color="green"
              description="Pet spaces across your clinics"
            />
            <StatCard
              title="Active Flyers"
              value={stats.flyers}
              icon={<FileText className="h-8 w-8" />}
              link="/flyers"
              color="purple"
              description="Your active listings"
            />
            <StatCard
              title="Adoption Requests"
              value={stats.adoptionRequests}
              icon={<Heart className="h-8 w-8" />}
              link="/adoptions"
              color="red"
              description="Requests awaiting review"
            />
          </>
        ) : (
          <>
            <StatCard
              title="My Pets"
              value={stats.pets}
              icon={<PawPrint className="h-8 w-8" />}
              link="/pets"
              color="blue"
              description="Pets registered in your profile"
            />
            <StatCard
              title="Lost Pets"
              value={stats.lostPets}
              icon={<TrendingUp className="h-8 w-8" />}
              link="/pets"
              color="red"
              description="Pets currently marked as lost"
            />
            <StatCard
              title="Active Flyers"
              value={stats.flyers}
              icon={<FileText className="h-8 w-8" />}
              link="/flyers"
              color="green"
              description="Flyers you created"
            />
            <StatCard
              title="Notifications"
              value={stats.notifications}
              icon={<Bell className="h-8 w-8" />}
              description="Unread updates and alerts"
              link="/notifications"
              color="purple"
            />
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isVeterinarian ? (
            <>
              <Link
                to="/clinics"
                className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg text-center transition-colors"
              >
                <Building2 className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-blue-900">Manage Clinics</span>
              </Link>
              <Link
                to="/flyers"
                className="p-4 bg-green-50 hover:bg-green-100 rounded-lg text-center transition-colors"
              >
                <FileText className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-green-900">Create Flyer</span>
              </Link>
              <Link
                to="/adoptions"
                className="p-4 bg-pink-50 hover:bg-pink-100 rounded-lg text-center transition-colors"
              >
                <Heart className="h-8 w-8 text-pink-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-pink-900">View Requests</span>
              </Link>
              <Link
                to="/donations"
                className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg text-center transition-colors"
              >
                <DollarSign className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-purple-900">View Donations</span>
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/pets"
                className="p-4 bg-primary-50 hover:bg-primary-100 rounded-lg text-center transition-colors"
              >
                <PawPrint className="h-8 w-8 text-primary-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-primary-900">Add Pet</span>
              </Link>
              <Link
                to="/flyers"
                className="p-4 bg-green-50 hover:bg-green-100 rounded-lg text-center transition-colors"
              >
                <FileText className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-green-900">Create Flyer</span>
              </Link>
              <Link
                to="/adoptions"
                className="p-4 bg-pink-50 hover:bg-pink-100 rounded-lg text-center transition-colors"
              >
                <Heart className="h-8 w-8 text-pink-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-pink-900">View Adoptions</span>
              </Link>
              <Link
                to="/clinics"
                className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg text-center transition-colors"
              >
                <Building2 className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <span className="text-sm font-medium text-purple-900">Find Clinics</span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Recent Notifications */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Notifications</h2>
        {recentNotifications.length > 0 ? (
          <div className="space-y-3">
            {recentNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 rounded-lg border ${
                  notification.isRead ? 'bg-gray-50 border-gray-200' : 'bg-primary-50 border-primary-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{notification.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                  </div>
                  {!notification.isRead && (
                    <span className="ml-2 px-2 py-1 bg-primary-600 text-white text-xs rounded-full">
                      New
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No notifications yet</p>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, link, color, description }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    red: 'bg-red-50 text-red-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <Link to={link} className="card hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          {description && (
            <p className="text-xs text-gray-500 mt-1">{description}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
    </Link>
  );
};

export default Dashboard;

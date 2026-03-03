import React from 'react';
import { Link } from 'react-router-dom';
import { PawPrint, Heart, MapPin, Shield } from 'lucide-react';

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <PawPrint className="h-20 w-20 text-primary-600" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            PetReunite
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Find lost pets, manage adoptions, support veterinary clinics, and help pets find their forever homes.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              to="/signup"
              className="btn-primary text-lg px-8 py-3"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="btn-secondary text-lg px-8 py-3"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <Feature
            icon={<PawPrint className="h-8 w-8" />}
            title="Pet Management"
            description="Keep track of your pets and mark them as lost or found."
          />
          <Feature
            icon={<MapPin className="h-8 w-8" />}
            title="Location-Based Search"
            description="Find lost pets or pets available for adoption near you with our map feature."
          />
          <Feature
            icon={<Heart className="h-8 w-8" />}
            title="Adoption System"
            description="Connect with veterinary clinics and adopt pets in need of a loving home."
          />
          <Feature
            icon={<Shield className="h-8 w-8" />}
            title="Support Clinics"
            description="Donate to veterinary clinics and help them continue their important work."
          />
        </div>
      </div>
    </div>
  );
};

const Feature = ({ icon, title, description }) => (
  <div className="card text-center">
    <div className="flex justify-center text-primary-600 mb-4">
      {icon}
    </div>
    <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600">{description}</p>
  </div>
);

export default Home;

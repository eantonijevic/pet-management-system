import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const OAuth2RedirectHandler = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { updateUser } = useAuth();

  useEffect(() => {
    const token = searchParams.get('token');
    const userId = searchParams.get('userId');
    const email = searchParams.get('email');
    const firstName = searchParams.get('firstName');
    const lastName = searchParams.get('lastName');
    const role = searchParams.get('role');
    const isNewUser = searchParams.get('isNewUser') === 'true';
    const error = searchParams.get('error');

    if (error) {
      console.error('OAuth2 Error:', error);
      navigate('/login', { 
        state: { error: 'Authentication failed. Please try again.' } 
      });
      return;
    }

    if (token && userId && email) {
      // Save token
      localStorage.setItem('token', token);
      
      // Save user info
      const userData = {
        id: Number(userId),
        email,
        firstName,
        lastName,
        role
      };
      localStorage.setItem('user', JSON.stringify(userData));

      // Update auth context
      updateUser(userData);

      // If this is a new user, redirect to role selection
      if (isNewUser) {
        navigate(`/oauth2/role-selection?firstName=${firstName}&lastName=${lastName}`);
      } else {
        // Existing user, go to dashboard
        navigate('/dashboard');
      }
    } else {
      navigate('/login', { 
        state: { error: 'Authentication failed. Missing required information.' } 
      });
    }
  }, [searchParams, navigate, updateUser]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-gray-600">Completing sign in...</p>
      </div>
    </div>
  );
};

export default OAuth2RedirectHandler;

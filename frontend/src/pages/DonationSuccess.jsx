import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, ArrowRight, Home, Receipt } from 'lucide-react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { donationService } from '../services/donationService';
import toast from 'react-hot-toast';

const DonationSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [donationProcessed, setDonationProcessed] = useState(false);
  
  // MercadoPago returns several parameters in the URL
  const paymentId = searchParams.get('payment_id');
  const status = searchParams.get('status');
  const externalReference = searchParams.get('external_reference');
  const merchantOrderId = searchParams.get('merchant_order_id');

  useEffect(() => {
    const processDonation = async () => {
      // Log what MercadoPago sent us
      console.log('MercadoPago redirect params:', {
        paymentId,
        status,
        externalReference,
        merchantOrderId
      });

      try {
        // If we have a transaction ID (external reference), we can complete it
        if (externalReference) {
          console.log('Attempting to complete donation:', externalReference);
          const result = await donationService.completeDonation(externalReference);
          console.log('Donation completed successfully:', result);
          toast.success('Your donation has been received! Thank you for your generosity.');
          setDonationProcessed(true);
        } else {
          console.warn('No external reference found in URL parameters');
        }
      } catch (error) {
        console.error('Error processing donation:', error);
        console.error('Error details:', error.response?.data);
        toast.error('There was an issue processing your donation. Please contact support if needed.');
      } finally {
        setIsLoading(false);
      }
    };

    processDonation();
  }, [externalReference, status]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Processing your donation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <Card className="text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-green-100 rounded-full p-6">
              <CheckCircle className="w-16 h-16 text-green-600" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Payment Successful!
          </h1>

          <p className="text-lg text-gray-600 mb-8">
            Thank you for your generous donation! Your support helps veterinary clinics
            care for pets in need.
          </p>

          {paymentId && (
            <div className="bg-gray-50 rounded-lg p-4 mb-8">
              <div className="flex items-center justify-center text-sm text-gray-600 mb-2">
                <Receipt className="w-4 h-4 mr-2" />
                Transaction Details
              </div>
              <div className="space-y-1 text-sm">
                <div>
                  <span className="font-medium">Payment ID:</span>{' '}
                  <span className="text-gray-600">{paymentId}</span>
                </div>
                {externalReference && (
                  <div>
                    <span className="font-medium">Reference:</span>{' '}
                    <span className="text-gray-600">{externalReference}</span>
                  </div>
                )}
                <div>
                  <span className="font-medium">Status:</span>{' '}
                  <span className="text-green-600 font-semibold capitalize">
                    {status || 'Approved'}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <p className="text-sm text-blue-800">
              💡 <strong>What happens next?</strong><br />
              The clinic will receive your donation immediately and can use it to provide
              care for animals. You'll receive an email confirmation shortly.
            </p>
          </div>

          <div className="flex gap-4 justify-center">
            <Button
              variant="primary"
              onClick={() => navigate('/donations')}
              className="flex items-center gap-2"
            >
              View My Donations
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2"
            >
              <Home className="w-4 h-4" />
              Go Home
            </Button>
          </div>
        </Card>

        <div className="mt-8 text-center text-sm text-gray-600">
          <p>
            Need help? Contact us at{' '}
            <a href="mailto:support@petmanagement.com" className="text-primary-600 hover:underline">
              support@petmanagement.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default DonationSuccess;

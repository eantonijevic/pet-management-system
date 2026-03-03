import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { XCircle, ArrowRight, Home, HelpCircle } from 'lucide-react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { donationService } from '../services/donationService';

const DonationFailure = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const paymentId = searchParams.get('payment_id');
  const status = searchParams.get('status');
  const externalReference = searchParams.get('external_reference');

  useEffect(() => {
    const markDonationFailed = async () => {
      try {
        if (externalReference) {
          await donationService.failDonation(externalReference);
        }
      } catch (error) {
        console.error('Error marking donation as failed:', error);
      }
    };

    markDonationFailed();
  }, [externalReference]);

  const getErrorMessage = () => {
    const statusMessages = {
      rejected: 'Your payment was rejected by the payment processor.',
      cancelled: 'The payment was cancelled.',
      null: 'The payment could not be processed.',
    };
    return statusMessages[status] || statusMessages.null;
  };

  const getCommonReasons = () => {
    return [
      'Insufficient funds in your account',
      'Card has expired or is invalid',
      'Payment was cancelled by user',
      'Transaction limit exceeded',
      'Security verification failed',
    ];
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <Card className="text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-red-100 rounded-full p-6">
              <XCircle className="w-16 h-16 text-red-600" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Payment Failed
          </h1>

          <p className="text-lg text-gray-600 mb-8">
            {getErrorMessage()}
          </p>

          {paymentId && (
            <div className="bg-gray-50 rounded-lg p-4 mb-8">
              <div className="flex items-center justify-center text-sm text-gray-600 mb-2">
                <HelpCircle className="w-4 h-4 mr-2" />
                Transaction Details
              </div>
              <div className="space-y-1 text-sm">
                {paymentId && (
                  <div>
                    <span className="font-medium">Payment ID:</span>{' '}
                    <span className="text-gray-600">{paymentId}</span>
                  </div>
                )}
                {externalReference && (
                  <div>
                    <span className="font-medium">Reference:</span>{' '}
                    <span className="text-gray-600">{externalReference}</span>
                  </div>
                )}
                <div>
                  <span className="font-medium">Status:</span>{' '}
                  <span className="text-red-600 font-semibold capitalize">
                    {status || 'Failed'}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-8 text-left">
            <h3 className="font-semibold text-yellow-900 mb-2 flex items-center">
              <HelpCircle className="w-4 h-4 mr-2" />
              Common reasons for payment failure:
            </h3>
            <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
              {getCommonReasons().map((reason, index) => (
                <li key={index}>{reason}</li>
              ))}
            </ul>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <p className="text-sm text-blue-800">
              💡 <strong>What can you do?</strong><br />
              Don't worry! Your donation was not processed, and no charges were made.
              You can try again with a different payment method.
            </p>
          </div>

          <div className="flex gap-4 justify-center">
            <Button
              variant="primary"
              onClick={() => navigate('/clinics')}
              className="flex items-center gap-2"
            >
              Try Again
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

export default DonationFailure;

import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock, ArrowRight, Home } from 'lucide-react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';

const DonationPending = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const paymentId = searchParams.get('payment_id');
  const externalReference = searchParams.get('external_reference');

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <Card className="text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-yellow-100 rounded-full p-6">
              <Clock className="w-16 h-16 text-yellow-600" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Payment Pending
          </h1>

          <p className="text-lg text-gray-600 mb-8">
            Your payment is being processed. This may take a few moments.
          </p>

          {paymentId && (
            <div className="bg-gray-50 rounded-lg p-4 mb-8">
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
                  <span className="text-yellow-600 font-semibold">Pending</span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <p className="text-sm text-blue-800">
              💡 <strong>What happens next?</strong><br />
              We're waiting for confirmation from the payment processor. You'll receive
              an email once the payment is confirmed. Check your donation history for updates.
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

export default DonationPending;

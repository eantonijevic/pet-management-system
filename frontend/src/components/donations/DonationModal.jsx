import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, DollarSign, ExternalLink } from 'lucide-react';
import Modal from '../common/Modal';
import FormInput from '../common/FormInput';
import FormTextarea from '../common/FormTextarea';
import Button from '../common/Button';
import toast from 'react-hot-toast';
import { donationService } from '../../services/donationService';

const DonationModal = ({ isOpen, onClose, clinic, onSuccess }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    amount: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (parseFloat(formData.amount) <= 0) {
      toast.error('Please enter a valid donation amount');
      return;
    }

    setIsSubmitting(true);

    try {
      const donationData = {
        clinicId: clinic.id,
        amount: parseFloat(formData.amount),
        message: formData.message || null
      };

      // Create MercadoPago payment preference and get URL
      const response = await donationService.createDonation(donationData);
      
      if (response.preferenceUrl) {
        // Check if it's a mock URL (MercadoPago not configured)
        if (response.preferenceUrl === 'mock-payment-url') {
          // MercadoPago not configured - offer test donation
          const confirmTest = window.confirm(
            'MercadoPago is not configured in this environment.\n\n' +
            'Would you like to create a test donation instead?\n\n' +
            'Note: In production, this would redirect to MercadoPago payment gateway.'
          );
          
          if (confirmTest) {
            // Create direct donation for testing
            const donation = await donationService.createDirectDonation(donationData);
            
            // Auto-complete the test donation
            if (donation.id) {
              try {
                await donationService.completeDonation(donation.id.toString());
                toast.success('Test donation completed successfully!');
              } catch (error) {
                console.error('Error completing test donation:', error);
                toast.warning('Test donation created but not auto-completed. Please complete manually.');
              }
            }
            
            // Reset form
            setFormData({
              amount: '',
              message: ''
            });

            if (onSuccess) {
              onSuccess();
            }
            
            onClose();
          } else {
            setIsSubmitting(false);
          }
        } else {
          // Real MercadoPago URL - open in popup
          toast.success('Opening MercadoPago payment window...');
          
          // Calculate popup position (centered)
          const width = 600;
          const height = 700;
          const left = window.screen.width / 2 - width / 2;
          const top = window.screen.height / 2 - height / 2;
          
          // Open popup
          const popup = window.open(
            response.preferenceUrl,
            'MercadoPago Payment',
            `width=${width},height=${height},left=${left},top=${top},toolbar=no,location=no,status=no,menubar=no`
          );
          
          // Monitor popup
          if (popup) {
            const checkPopup = setInterval(() => {
              if (popup.closed) {
                clearInterval(checkPopup);
                
                // Reset form
                setFormData({
                  amount: '',
                  message: ''
                });
                
                setIsSubmitting(false);
                
                // Close modal and redirect to donations page
                onClose();
                navigate('/donations');
              }
            }, 500);
          } else {
            toast.error('Popup blocked! Please allow popups for this site.');
            setIsSubmitting(false);
          }
        }
      } else {
        toast.error('Failed to create payment preference');
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error('Error creating donation:', error);
      toast.error(error.response?.data?.message || 'Failed to process donation. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (!clinic) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Make a Donation">
      <div>
        <p className="text-sm text-gray-600 mb-6">
          Support {clinic.name}
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount */}
          <FormInput
            label="Donation Amount (ARS)"
            name="amount"
            type="number"
            min="1"
            step="0.01"
            value={formData.amount}
            onChange={handleChange}
            required
            placeholder="e.g., 1000.00"
            icon={DollarSign}
            helpText="Minimum donation: $1.00 ARS"
          />

          {/* Message */}
          <FormTextarea
            label="Message (Optional)"
            name="message"
            value={formData.message}
            onChange={handleChange}
            rows={3}
            placeholder="Leave a message of support..."
          />

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="success"
              disabled={isSubmitting}
              className="flex-1"
            >
              {isSubmitting ? 'Processing...' : (
                <span className="flex items-center justify-center gap-2">
                  Proceed to Payment
                  <ExternalLink className="w-4 h-4" />
                </span>
              )}
            </Button>
          </div>
        </form>

        {/* Note */}
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-800">
            <strong>Secure Payment via MercadoPago</strong><br />
            A popup window will open for you to complete your payment securely.
            The clinic's balance will be updated once payment is confirmed.
          </p>
          <p className="text-xs text-gray-600 mt-2">
            <em>Note: If MercadoPago is not configured, you'll be offered a test donation option for development/testing purposes.</em>
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default DonationModal;

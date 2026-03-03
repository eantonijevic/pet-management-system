import { useState } from 'react';
import Modal from '../common/Modal';
import FormTextarea from '../common/FormTextarea';
import Button from '../common/Button';
import { adoptionService } from '../../services/adoptionService';

const AdoptionRequestModal = ({ isOpen, onClose, flyerId, flyerTitle, clinicId, clinicName, onSuccess }) => {
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await adoptionService.createRequest({
        flyerId,
        clinicId,
        message: message.trim() || 'I am interested in adopting this pet.'
      });
      
      onSuccess && onSuccess();
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit adoption request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setMessage('');
    setError('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Request Pet Adoption"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Pet:</strong> {flyerTitle}
          </p>
          <p className="text-xs text-blue-600 mt-1">
            {clinicId && clinicName 
              ? `Your adoption request will be sent to ${clinicName} for review.`
              : 'Your adoption request will be sent to the pet owner for review.'
            }
          </p>
        </div>

        <FormTextarea
          label="Message (Optional)"
          name="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us why you'd like to adopt this pet..."
          rows={4}
        />

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AdoptionRequestModal;

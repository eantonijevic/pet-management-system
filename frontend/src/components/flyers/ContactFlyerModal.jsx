import { useState } from 'react';
import { X, Send } from 'lucide-react';
import Modal from '../common/Modal';
import FormTextarea from '../common/FormTextarea';
import Button from '../common/Button';
import toast from 'react-hot-toast';
import flyerService from '../../services/flyerService';

const ContactFlyerModal = ({ flyer, isOpen, onClose }) => {
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    setIsSubmitting(true);

    try {
      await flyerService.contactOwner(flyer.id, message.trim());
      toast.success('Message sent successfully!');
      setMessage('');
      onClose();
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setMessage('');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Contact Owner">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Flyer Info */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-semibold text-gray-900 mb-2">{flyer?.title}</h4>
          <div className="text-sm text-gray-600 space-y-1">
            <p>Type: <span className="font-medium">{flyer?.type}</span></p>
            <p>Location: <span className="font-medium">{flyer?.location}</span></p>
            {flyer?.contactEmail && (
              <p>Email: <span className="font-medium">{flyer.contactEmail}</span></p>
            )}
            {flyer?.contactPhone && (
              <p>Phone: <span className="font-medium">{flyer.contactPhone}</span></p>
            )}
          </div>
        </div>

        {/* Message */}
        <FormTextarea
          label="Your Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={6}
          placeholder="Write your message here... Include your contact information if you'd like the owner to reach you directly."
        />

        <p className="text-sm text-gray-500">
          Your message will be sent to the flyer owner via their contact information above.
        </p>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            className="flex-1"
          >
            <Send className="w-4 h-4 mr-2" />
            {isSubmitting ? 'Sending...' : 'Send Message'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ContactFlyerModal;

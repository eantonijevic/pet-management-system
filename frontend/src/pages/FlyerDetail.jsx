import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, MapPin, Calendar, Phone, Mail, Edit, Trash2, 
  CheckCircle, Heart, Share2
} from 'lucide-react';
import { format } from 'date-fns';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import FlyerShareModal from '../components/common/FlyerShareModal';
import FlyerMetaTags from '../components/common/FlyerMetaTags';
import CommentSection from '../components/flyers/CommentSection';
import ContactFlyerModal from '../components/flyers/ContactFlyerModal';
import FlyerForm from '../components/flyers/FlyerForm';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { AdoptionRequestModal } from '../components/adoption';
import toast from 'react-hot-toast';
import flyerService from '../services/flyerService';
import { adoptionService } from '../services/adoptionService';
import { useAuth } from '../context/AuthContext';
import getDefaultPetImage from '../utils/defaultPetImages';

const getImageUrl = (path) => {
  if (!path) return null;
  // Handle data URIs, blob URLs, and external URLs
  if (path.startsWith('data:') || path.startsWith('blob:') || path.startsWith('http')) return path;
  return `http://localhost:8080${path}`;
};

const FlyerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [flyer, setFlyer] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isResolveDialogOpen, setIsResolveDialogOpen] = useState(false);
  const [isAdoptionModalOpen, setIsAdoptionModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [existingAdoptionRequest, setExistingAdoptionRequest] = useState(null);

  useEffect(() => {
    fetchFlyer();
    if (user) {
      checkExistingAdoptionRequest();
    }
  }, [id, user]);

  const fetchFlyer = async () => {
    try {
      setIsLoading(true);
      const data = await flyerService.getFlyerById(id);
      setFlyer(data);
    } catch (error) {
      console.error('Failed to load flyer:', error);
      toast.error('Failed to load flyer');
      navigate('/flyers');
    } finally {
      setIsLoading(false);
    }
  };

  const checkExistingAdoptionRequest = async () => {
    try {
      const response = await adoptionService.getMyRequests(0, 100);
      const existingRequest = response.content.find(
        req => req.flyerId === parseInt(id) && 
               (req.status === 'PENDING' || req.status === 'ACCEPTED')
      );
      setExistingAdoptionRequest(existingRequest);
    } catch (error) {
      console.error('Failed to check adoption requests:', error);
    }
  };

  const handleEdit = async (flyerData) => {
    try {
      await flyerService.updateFlyer(id, flyerData);
      toast.success('Flyer updated successfully');
      setIsEditModalOpen(false);
      fetchFlyer();
    } catch (error) {
      console.error('Failed to update flyer:', error);
      toast.error('Failed to update flyer');
    }
  };

  const handleDelete = async () => {
    try {
      await flyerService.deleteFlyer(id);
      toast.success('Flyer deleted successfully');
      navigate('/flyers');
    } catch (error) {
      console.error('Failed to delete flyer:', error);
      toast.error('Failed to delete flyer');
    }
  };

  const handleMarkResolved = async () => {
    try {
      const newStatus = flyer.status === 'ACTIVE' ? 'RESOLVED' : 'ACTIVE';
      await flyerService.updateFlyer(id, { ...flyer, status: newStatus });
      toast.success(newStatus === 'RESOLVED' ? 'Flyer marked as resolved' : 'Flyer reactivated');
      setIsResolveDialogOpen(false);
      fetchFlyer();
    } catch (error) {
      console.error('Failed to update status:', error);
      toast.error('Failed to update status');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!flyer) {
    return null;
  }

  const isOwner = user && user.id === flyer.ownerId;
  const images = flyer.imageUrls && flyer.imageUrls.length > 0 
    ? flyer.imageUrls.map(url => getImageUrl(url))
    : [getDefaultPetImage(flyer.petType)];

  const getTypeBadge = (type) => {
    const variants = {
      LOST: 'error',
      ADOPTION: 'info'
    };
    return variants[type] || 'default';
  };

  const getStatusBadge = (status) => {
    const variants = {
      ACTIVE: 'success',
      RESOLVED: 'default',
      CLOSED: 'default'
    };
    return variants[status] || 'default';
  };

  // Prepare social share data
  const shareTitle = flyer.title;
  const shareDescription = (() => {
    const typeText = flyer.type === 'LOST' ? 'Lost Pet' : 'Pet for Adoption';
    const petInfo = flyer.breed ? `${flyer.breed} ${flyer.petType}` : flyer.petType;
    return `${typeText}: ${petInfo} in ${flyer.location}`;
  })();
  const shareHashtags = flyer.type === 'LOST' 
    ? ['LostPet', 'HelpFindMe', 'PetRescue'] 
    : ['AdoptDontShop', 'PetAdoption', 'RescuePet'];

  return (
    <>
      {/* Meta tags for social sharing */}
      <FlyerMetaTags flyer={flyer} />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/flyers')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Flyers
        </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Image Gallery */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="relative h-96 bg-gray-200">
              <img
                src={images[selectedImage]}
                alt={flyer.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4 flex gap-2">
                <Badge variant={getTypeBadge(flyer.type)}>{flyer.type}</Badge>
                <Badge variant={getStatusBadge(flyer.status)}>{flyer.status}</Badge>
              </div>
            </div>

            {/* Thumbnails */}
            {flyer.imageUrls && flyer.imageUrls.length > 1 && (
              <div className="p-4 flex gap-2 overflow-x-auto">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                      selectedImage === idx ? 'border-blue-500' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{flyer.title}</h1>

            {/* Pet Info */}
            {flyer.petType && (
              <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                <span className="font-medium">{flyer.petType}</span>
                {flyer.breed && <span>• {flyer.breed}</span>}
                {flyer.age && <span>• {flyer.age} years old</span>}
                {flyer.gender && <span>• {flyer.gender}</span>}
              </div>
            )}

            {/* Description */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-700 whitespace-pre-wrap">{flyer.description}</p>
            </div>

            {/* Location */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Location</h3>
              <div className="flex items-start gap-2 text-gray-700">
                <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>{flyer.location}</span>
              </div>
            </div>

            {/* Last Seen Date */}
            {flyer.type === 'LOST' && flyer.lastSeenDate && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Last Seen</h3>
                <div className="flex items-center gap-2 text-gray-700">
                  <Calendar className="w-5 h-5" />
                  <span>{format(new Date(flyer.lastSeenDate), 'MMMM d, yyyy')}</span>
                </div>
              </div>
            )}

            {/* Posted Date */}
            <div className="text-sm text-gray-500 pt-4 border-t">
              Posted on {format(new Date(flyer.createdAt), 'MMMM d, yyyy')}
            </div>
          </div>

          {/* Comments */}
          <CommentSection flyerId={id} />
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Actions */}
          {isOwner && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Manage Flyer</h3>
              <div className="space-y-3">
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => setIsEditModalOpen(true)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Flyer
                </Button>
                {flyer.status === 'ACTIVE' ? (
                  <Button
                    variant="success"
                    className="w-full"
                    onClick={() => setIsResolveDialogOpen(true)}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark as Resolved
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    className="w-full"
                    onClick={() => setIsResolveDialogOpen(true)}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Reactivate Flyer
                  </Button>
                )}
                <Button
                  variant="danger"
                  className="w-full"
                  onClick={() => setIsDeleteDialogOpen(true)}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Flyer
                </Button>
              </div>
            </div>
          )}

          {/* Contact Info */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
            <div className="space-y-3">
              {flyer.contactEmail && (
                <div className="flex items-start gap-3 text-gray-700">
                  <Mail className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <a href={`mailto:${flyer.contactEmail}`} className="hover:text-blue-600">
                    {flyer.contactEmail}
                  </a>
                </div>
              )}
              {flyer.contactPhone && (
                <div className="flex items-start gap-3 text-gray-700">
                  <Phone className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <a href={`tel:${flyer.contactPhone}`} className="hover:text-blue-600">
                    {flyer.contactPhone}
                  </a>
                </div>
              )}
            </div>
            {!isOwner && flyer.status === 'ACTIVE' && (
              <>
                {flyer.type !== 'ADOPTION' && (
                  <Button
                    variant="primary"
                    className="w-full mt-4"
                    onClick={() => setIsContactModalOpen(true)}
                  >
                    Contact Owner
                  </Button>
                )}
                {flyer.type === 'ADOPTION' && user && (
                  <>
                    {existingAdoptionRequest ? (
                      <div className="mt-4 space-y-2">
                        <Button
                          variant="secondary"
                          className="w-full cursor-not-allowed opacity-60"
                          disabled
                        >
                          <Heart className="w-4 h-4 mr-2" />
                          {existingAdoptionRequest.status === 'PENDING' 
                            ? 'Request Pending' 
                            : 'Request Accepted'}
                        </Button>
                        <p className="text-xs text-gray-600 text-center">
                          {existingAdoptionRequest.status === 'PENDING'
                            ? 'Your adoption request is pending review'
                            : 'Your adoption request has been accepted'}
                        </p>
                      </div>
                    ) : (
                      <Button
                        variant="primary"
                        className="w-full mt-4"
                        onClick={() => setIsAdoptionModalOpen(true)}
                      >
                        <Heart className="w-4 h-4 mr-2" />
                        Request Adoption
                      </Button>
                    )}
                  </>
                )}
              </>
            )}
          </div>

          {/* Share */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              <Share2 className="w-5 h-5 inline mr-2" />
              Share This Flyer
            </h3>
            <Button
              variant="primary"
              className="w-full"
              onClick={() => setIsShareModalOpen(true)}
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Flyer
            </Button>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Share on Facebook, Twitter, or copy link
            </p>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Flyer"
        size="lg"
      >
        <FlyerForm
          flyer={flyer}
          onSubmit={handleEdit}
          onCancel={() => setIsEditModalOpen(false)}
        />
      </Modal>

      {/* Contact Modal */}
      <ContactFlyerModal
        flyer={flyer}
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Flyer"
        message="Are you sure you want to delete this flyer? This action cannot be undone."
        confirmText="Delete"
        variant="danger"
      />

      {/* Resolve Confirmation */}
      <ConfirmDialog
        isOpen={isResolveDialogOpen}
        onClose={() => setIsResolveDialogOpen(false)}
        onConfirm={handleMarkResolved}
        title={flyer?.status === 'ACTIVE' ? 'Mark as Resolved' : 'Reactivate Flyer'}
        message={flyer?.status === 'ACTIVE' 
          ? 'Are you sure you want to mark this flyer as resolved? This will indicate that the pet has been found or adopted.'
          : 'Are you sure you want to reactivate this flyer? It will become visible in active listings again.'}
        confirmText={flyer?.status === 'ACTIVE' ? 'Mark as Resolved' : 'Reactivate'}
        variant={flyer?.status === 'ACTIVE' ? 'success' : 'primary'}
      />

      {/* Adoption Request Modal */}
      {flyer && (
        <AdoptionRequestModal
          isOpen={isAdoptionModalOpen}
          onClose={() => setIsAdoptionModalOpen(false)}
          flyerId={flyer.id}
          flyerTitle={flyer.title}
          clinicId={flyer.clinicId}
          clinicName={flyer.clinicName}
          onSuccess={() => {
            toast.success('Adoption request submitted successfully');
            setIsAdoptionModalOpen(false);
            checkExistingAdoptionRequest();
          }}
        />
      )}

      {/* Share Modal */}
      <FlyerShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        shareData={{
          url: window.location.href,
          title: shareTitle,
          description: shareDescription,
          hashtags: shareHashtags
        }}
      />
      </div>
    </>
  );
};

export default FlyerDetail;

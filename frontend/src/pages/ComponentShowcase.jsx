import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { PawPrint } from 'lucide-react';
import {
  Button,
  Card,
  Modal,
  LoadingSpinner,
  ErrorMessage,
  Badge,
  EmptyState,
  FormInput,
  FormTextarea,
  FormSelect,
  FormCheckbox,
  FormRadio,
  ImageUpload,
  SearchBar,
  Pagination,
  ConfirmDialog,
} from '../components/common';

const ComponentShowcase = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    subscribe: false,
    gender: 'male',
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Component Showcase</h1>
          <p className="text-gray-600">Phase 1 - Foundation Components Complete! ✅</p>
        </div>

        {/* Buttons */}
        <Card>
          <h2 className="text-2xl font-bold mb-4">Buttons</h2>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" onClick={() => toast.success('Primary button clicked!')}>
              Primary
            </Button>
            <Button variant="secondary" onClick={() => toast('Secondary button clicked!')}>
              Secondary
            </Button>
            <Button variant="danger" onClick={() => toast.error('Danger button clicked!')}>
              Danger
            </Button>
            <Button variant="success" onClick={() => toast.success('Success button clicked!')}>
              Success
            </Button>
            <Button variant="outline">Outline</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="mt-4 flex gap-3">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>
        </Card>

        {/* Badges */}
        <Card>
          <h2 className="text-2xl font-bold mb-4">Badges</h2>
          <div className="flex flex-wrap gap-3">
            <Badge variant="primary">Primary</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="danger">Danger</Badge>
            <Badge variant="info">Info</Badge>
            <Badge variant="gray">Gray</Badge>
            <Badge variant="success" dot>With Dot</Badge>
          </div>
        </Card>

        {/* Form Components */}
        <Card>
          <h2 className="text-2xl font-bold mb-4">Form Components</h2>
          <div className="max-w-2xl">
            <FormInput
              label="Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
              required
            />
            
            <FormTextarea
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter description"
              rows={3}
            />
            
            <FormSelect
              label="Category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              options={[
                { value: 'dog', label: 'Dog' },
                { value: 'cat', label: 'Cat' },
                { value: 'bird', label: 'Bird' },
              ]}
              required
            />
            
            <FormCheckbox
              label="Subscribe to newsletter"
              name="subscribe"
              checked={formData.subscribe}
              onChange={handleChange}
            />
            
            <FormRadio
              label="Gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
              ]}
              direction="horizontal"
            />
          </div>
        </Card>

        {/* Search Bar & Pagination */}
        <Card>
          <h2 className="text-2xl font-bold mb-4">Search & Pagination</h2>
          <SearchBar
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search pets..."
          />
          <div className="mt-6">
            <Pagination
              currentPage={currentPage}
              totalPages={10}
              onPageChange={setCurrentPage}
            />
          </div>
        </Card>

        {/* Modals & Dialogs */}
        <Card>
          <h2 className="text-2xl font-bold mb-4">Modals & Dialogs</h2>
          <div className="flex gap-3">
            <Button onClick={() => setIsModalOpen(true)}>
              Open Modal
            </Button>
            <Button variant="danger" onClick={() => setIsConfirmOpen(true)}>
              Open Confirm Dialog
            </Button>
          </div>
        </Card>

        {/* Error Message */}
        <Card>
          <h2 className="text-2xl font-bold mb-4">Error & Info Messages</h2>
          <div className="space-y-4">
            <ErrorMessage
              variant="error"
              title="Error occurred"
              message="Something went wrong. Please try again."
              onRetry={() => toast.success('Retrying...')}
            />
            <ErrorMessage
              variant="warning"
              message="This is a warning message."
            />
            <ErrorMessage
              variant="info"
              message="This is an informational message."
            />
          </div>
        </Card>

        {/* Empty State */}
        <Card padding="none">
          <EmptyState
            icon={PawPrint}
            title="No pets found"
            description="Add your first pet to get started with the pet management system."
            action={
              <Button onClick={() => toast.success('Add pet clicked!')}>
                Add Pet
              </Button>
            }
          />
        </Card>

        {/* Loading Spinner */}
        <Card padding="none">
          <LoadingSpinner message="Loading your pets..." />
        </Card>

        {/* Image Upload */}
        <Card>
          <h2 className="text-2xl font-bold mb-4">Image Upload</h2>
          <ImageUpload
            label="Pet Photo"
            onUpload={(file) => {
              if (file) {
                toast.success(`Uploaded: ${file.name}`);
              }
            }}
            required
          />
        </Card>
      </div>

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Example Modal"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              toast.success('Saved!');
              setIsModalOpen(false);
            }}>
              Save
            </Button>
          </>
        }
      >
        <p className="text-gray-600">
          This is a modal dialog. You can put any content here including forms, images, or other components.
        </p>
      </Modal>

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          toast.success('Confirmed!');
          setIsConfirmOpen(false);
        }}
        title="Delete Pet"
        message="Are you sure you want to delete this pet? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};

export default ComponentShowcase;

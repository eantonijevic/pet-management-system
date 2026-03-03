import React from 'react';
import { AlertCircle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

/**
 * ConfirmDialog - Confirmation modal dialog
 * @param {boolean} isOpen - Whether dialog is open
 * @param {function} onClose - Close handler
 * @param {function} onConfirm - Confirm handler
 * @param {string} title - Dialog title
 * @param {string} message - Confirmation message
 * @param {string} confirmText - Confirm button text
 * @param {string} cancelText - Cancel button text
 * @param {string} variant - Dialog variant (danger, warning, info)
 * @param {boolean} loading - Whether confirm action is loading
 */
const ConfirmDialog = ({ 
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false
}) => {
  const variantStyles = {
    danger: {
      icon: 'text-red-600',
      button: 'danger',
    },
    warning: {
      icon: 'text-yellow-600',
      button: 'warning',
    },
    info: {
      icon: 'text-blue-600',
      button: 'primary',
    },
  };

  const style = variantStyles[variant] || variantStyles.danger;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button 
            variant="secondary" 
            onClick={onClose}
            disabled={loading}
          >
            {cancelText}
          </Button>
          <Button 
            variant={style.button}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processing...' : confirmText}
          </Button>
        </>
      }
    >
      <div className="flex items-start">
        <AlertCircle className={`h-6 w-6 ${style.icon} mr-3 flex-shrink-0 mt-1`} />
        <p className="text-gray-700">{message}</p>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;

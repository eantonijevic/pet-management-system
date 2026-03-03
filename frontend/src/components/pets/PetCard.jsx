import React from 'react';
import { Edit, Trash2, MapPin, Calendar, AlertCircle } from 'lucide-react';
import { Card, Button, Badge } from '../common';
import { format } from 'date-fns';

const getImageUrl = (path) => {
  if (!path) return null;
  // Handle data URIs, blob URLs, and external URLs
  if (path.startsWith('data:') || path.startsWith('blob:') || path.startsWith('http')) return path;
  return `http://localhost:8080${path}`;
};

/**
 * PetCard - Display single pet in a card
 * @param {Object} pet - Pet object
 * @param {function} onEdit - Edit handler
 * @param {function} onDelete - Delete handler
 * @param {function} onMarkLost - Mark as lost handler
 * @param {function} onMarkFound - Mark as found handler
 */
const PetCard = ({ pet, onEdit, onDelete, onMarkLost, onMarkFound }) => {
  const petTypeEmoji = {
    DOG: '🐕',
    CAT: '🐱',
    BIRD: '🐦',
    OTHER: '🐾',
  };

  return (
    <Card hover className="h-full flex flex-col">
      {/* Pet Image or Placeholder */}
      <div className="w-full h-48 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg mb-4 flex items-center justify-center">
        {pet.imageUrl ? (
          <img
            src={getImageUrl(pet.imageUrl)}
            alt={pet.name}
            className="w-full h-full object-cover rounded-lg"
          />
        ) : (
          <span className="text-6xl">{petTypeEmoji[pet.type] || '🐾'}</span>
        )}
      </div>

      {/* Pet Info */}
      <div className="flex-1 space-y-2">
        <div className="flex justify-between items-start">
          <h3 className="text-xl font-semibold text-gray-900">{pet.name}</h3>
          <Badge variant={pet.isLost ? 'danger' : 'success'}>
            {pet.isLost ? 'Lost' : 'Safe'}
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Badge variant="gray">{pet.type}</Badge>
          <span>•</span>
          <span>{pet.breed}</span>
        </div>

        <div className="flex items-center text-sm text-gray-500">
          <Calendar className="h-4 w-4 mr-1" />
          {pet.age} {pet.age === 1 ? 'year' : 'years'} old • {pet.gender}
        </div>

        {pet.description && (
          <p className="text-sm text-gray-600 line-clamp-2">{pet.description}</p>
        )}

        {pet.microchipId && (
          <div className="text-xs text-gray-500">
            Microchip: {pet.microchipId}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="mt-4 pt-4 border-t space-y-2">
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onEdit(pet)}
            className="flex-1"
          >
            <Edit className="h-4 w-4 mr-1" />
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => onDelete(pet.id)}
            className="flex-1"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
          </Button>
        </div>

        {/* Mark Lost/Found Button */}
        {pet.isLost ? (
          <Button
            variant="success"
            size="sm"
            onClick={() => onMarkFound(pet.id)}
            fullWidth
          >
            <MapPin className="h-4 w-4 mr-1" />
            Mark as Found
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onMarkLost(pet.id)}
            fullWidth
          >
            <AlertCircle className="h-4 w-4 mr-1" />
            Mark as Lost
          </Button>
        )}
      </div>
    </Card>
  );
};

export default PetCard;

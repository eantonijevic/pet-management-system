import React from 'react';
import PetCard from './PetCard';
import { EmptyState } from '../common';
import { PawPrint } from 'lucide-react';

/**
 * PetList - Grid/list of pet cards
 * @param {Array} pets - Array of pet objects
 * @param {function} onEdit - Edit handler
 * @param {function} onDelete - Delete handler
 * @param {function} onMarkLost - Mark as lost handler
 * @param {function} onMarkFound - Mark as found handler
 * @param {ReactNode} emptyAction - Action to show in empty state
 */
const PetList = ({ 
  pets, 
  onEdit, 
  onDelete, 
  onMarkLost, 
  onMarkFound,
  emptyAction 
}) => {
  if (!pets || pets.length === 0) {
    return (
      <EmptyState
        icon={PawPrint}
        title="No pets found"
        description="Add your first pet to get started with PetReunite."
        action={emptyAction}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {pets.map((pet) => (
        <PetCard
          key={pet.id}
          pet={pet}
          onEdit={onEdit}
          onDelete={onDelete}
          onMarkLost={onMarkLost}
          onMarkFound={onMarkFound}
        />
      ))}
    </div>
  );
};

export default PetList;

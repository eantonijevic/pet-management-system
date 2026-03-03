import ClinicCard from './ClinicCard';
import EmptyState from '../common/EmptyState';
import { Building2 } from 'lucide-react';

const ClinicList = ({ clinics, onView, onDonate, currentUser }) => {
  if (!clinics || clinics.length === 0) {
    return (
      <EmptyState
        icon={Building2}
        title="No clinics found"
        message="Try adjusting your search or filters"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {clinics.map((clinic) => (
        <ClinicCard
          key={clinic.id}
          clinic={clinic}
          onView={onView}
          onDonate={onDonate}
          currentUser={currentUser}
        />
      ))}
    </div>
  );
};

export default ClinicList;

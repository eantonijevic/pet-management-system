import DonationCard from './DonationCard';
import EmptyState from '../common/EmptyState';
import LoadingSpinner from '../common/LoadingSpinner';
import Pagination from '../common/Pagination';
import { DollarSign } from 'lucide-react';

const DonationList = ({
  donations,
  isLoading,
  showClinicInfo = true,
  showDonorInfo = false,
  currentPage,
  totalPages,
  onPageChange,
  onDismiss,
  onRestore,
  dismissedDonations = []
}) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!donations || donations.length === 0) {
    return (
      <EmptyState
        icon={DollarSign}
        message="No donations yet"
        description={
          showDonorInfo
            ? "You haven't received any donations yet"
            : "You haven't made any donations yet. Support a clinic today!"
        }
      />
    );
  }

  return (
    <div>
      {/* Donations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {donations.map((donation) => (
          <DonationCard
            key={donation.id}
            donation={donation}
            showClinicInfo={showClinicInfo}
            showDonorInfo={showDonorInfo}
            onDismiss={onDismiss}
            onRestore={onRestore}
            isDismissed={dismissedDonations.includes(donation.id)}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-6">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
};

export default DonationList;

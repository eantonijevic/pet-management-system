import { useState } from 'react';
import AdoptionRequestCard from './AdoptionRequestCard';
import Pagination from '../common/Pagination';
import EmptyState from '../common/EmptyState';
import { Inbox } from 'lucide-react';

const AdoptionRequestList = ({ requests, onAccept, onReject, onDismiss, isVeterinarian = false, showActions = false, isLoading = false }) => {
  const [currentPage, setCurrentPage] = useState(0);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!requests || requests.content?.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title="No adoption requests"
        description={
          isVeterinarian
            ? "You haven't received any adoption requests yet."
            : "You haven't made any adoption requests yet."
        }
      />
    );
  }

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    // Parent component should handle re-fetching with new page
  };

  return (
    <div className="space-y-4">
      {/* Request Cards */}
      <div className="grid gap-4">
        {requests.content.map((request) => (
          <AdoptionRequestCard
            key={request.id}
            request={request}
            onAccept={onAccept}
            onReject={onReject}
            onDismiss={onDismiss}
            isVeterinarian={isVeterinarian}
            showActions={showActions}
          />
        ))}
      </div>

      {/* Pagination */}
      {requests.totalPages > 1 && (
        <Pagination
          currentPage={requests.number}
          totalPages={requests.totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
};

export default AdoptionRequestList;

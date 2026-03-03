import { useState } from 'react';
import AdoptionHistoryCard from './AdoptionHistoryCard';
import Pagination from '../common/Pagination';
import EmptyState from '../common/EmptyState';
import { Heart } from 'lucide-react';

const AdoptionHistoryList = ({ adoptions, isLoading = false }) => {
  const [currentPage, setCurrentPage] = useState(0);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!adoptions || adoptions.content?.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="No adoption history"
        description="No pets have been adopted yet."
      />
    );
  }

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    // Parent component should handle re-fetching with new page
  };

  return (
    <div className="space-y-4">
      {/* History Cards */}
      <div className="grid gap-4">
        {adoptions.content.map((adoption) => (
          <AdoptionHistoryCard key={adoption.id} adoption={adoption} />
        ))}
      </div>

      {/* Pagination */}
      {adoptions.totalPages > 1 && (
        <Pagination
          currentPage={adoptions.number}
          totalPages={adoptions.totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
};

export default AdoptionHistoryList;

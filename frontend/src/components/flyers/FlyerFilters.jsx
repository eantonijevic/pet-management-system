import FormSelect from '../common/FormSelect';

const FlyerFilters = ({ filters, onFilterChange }) => {
  const flyerTypes = [
    { value: '', label: 'All Types' },
    { value: 'LOST', label: 'Lost' },
    { value: 'ADOPTION', label: 'Adoption' }
  ];

  const flyerStatuses = [
    { value: '', label: 'All Statuses' },
    { value: 'ACTIVE', label: 'Active' },
    { value: 'RESOLVED', label: 'Resolved' },
    { value: 'CLOSED', label: 'Closed' }
  ];

  const petTypes = [
    { value: '', label: 'All Pets' },
    { value: 'DOG', label: 'Dog' },
    { value: 'CAT', label: 'Cat' },
    { value: 'BIRD', label: 'Bird' },
    { value: 'OTHER', label: 'Other' }
  ];

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>
      
      <div className="space-y-4">
        {/* Flyer Type */}
        <FormSelect
          label="Flyer Type"
          value={filters.type || ''}
          onChange={(e) => onFilterChange({ ...filters, type: e.target.value })}
          options={flyerTypes}
          placeholder=""
        />

        {/* Flyer Status */}
        <FormSelect
          label="Status"
          value={filters.status || ''}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
          options={flyerStatuses}
          placeholder=""
        />

        {/* Pet Type */}
        <FormSelect
          label="Pet Type"
          value={filters.petType || ''}
          onChange={(e) => onFilterChange({ ...filters, petType: e.target.value })}
          options={petTypes}
          placeholder=""
        />
      </div>

      {/* Clear Filters */}
      {(filters.type || filters.status || filters.petType) && (
        <button
          onClick={() => onFilterChange({ type: '', status: '', petType: '' })}
          className="mt-4 w-full text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
};

export default FlyerFilters;

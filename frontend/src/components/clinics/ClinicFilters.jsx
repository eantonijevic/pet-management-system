import FormSelect from '../common/FormSelect';
import FormInput from '../common/FormInput';

const ClinicFilters = ({ filters, onFilterChange }) => {
  const availabilityOptions = [
    { value: '', label: 'All Clinics' },
    { value: 'available', label: 'Has Available Slots' },
    { value: 'full', label: 'Fully Booked' }
  ];

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>
      
      <div className="space-y-4">
        {/* Location Radius */}
        <FormInput
          label="Search Radius (km)"
          name="radius"
          type="number"
          min="1"
          max="200"
          value={filters.radius || ''}
          onChange={(e) => onFilterChange({ ...filters, radius: e.target.value })}
          placeholder="e.g., 50"
        />

        {/* Availability */}
        <FormSelect
          label="Availability"
          value={filters.availability || ''}
          onChange={(e) => onFilterChange({ ...filters, availability: e.target.value })}
          options={availabilityOptions}
          placeholder=""
        />
      </div>

      {/* Clear Filters */}
      {(filters.radius || filters.availability) && (
        <button
          onClick={() => onFilterChange({ radius: '', availability: '' })}
          className="mt-4 w-full text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
};

export default ClinicFilters;

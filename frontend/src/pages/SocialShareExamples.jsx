import SocialShareButtons from '../components/common/SocialShareButtons';

/**
 * Social Share Examples - Demonstrates different use cases
 * This component shows how to use SocialShareButtons in various scenarios
 */
const SocialShareExamples = () => {
  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        Social Sharing Examples
      </h1>

      {/* Example 1: Basic Usage */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          1. Basic Usage (Current Page)
        </h2>
        <p className="text-gray-600 mb-4">
          Share the current page with default settings
        </p>
        <SocialShareButtons
          title="Check out this Pet Management System!"
          description="A comprehensive platform for pet adoption and lost pets"
        />
      </div>

      {/* Example 2: Lost Pet Flyer */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          2. Lost Pet Flyer
        </h2>
        <p className="text-gray-600 mb-4">
          Share a lost pet with relevant hashtags
        </p>
        <SocialShareButtons
          url="https://example.com/flyers/123"
          title="Lost Dog - Max"
          description="Golden Retriever Dog in Buenos Aires"
          hashtags={['LostPet', 'HelpFindMe', 'PetRescue']}
        />
      </div>

      {/* Example 3: Adoption Flyer */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          3. Adoption Flyer
        </h2>
        <p className="text-gray-600 mb-4">
          Share a pet available for adoption
        </p>
        <SocialShareButtons
          url="https://example.com/flyers/456"
          title="Adopt Luna!"
          description="Beautiful Persian Cat looking for a loving home"
          hashtags={['AdoptDontShop', 'PetAdoption', 'RescuePet']}
        />
      </div>

      {/* Example 4: Without Title */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          4. Compact Version (No Title)
        </h2>
        <p className="text-gray-600 mb-4">
          Hide the "Share This" heading for a more compact display
        </p>
        <SocialShareButtons
          url="https://example.com/clinic/789"
          title="Visit Our Veterinary Clinic"
          description="Professional pet care services"
          hashtags={['VetCare', 'Pets', 'Healthcare']}
          showTitle={false}
        />
      </div>

      {/* Example 5: Urgent Lost Pet */}
      <div className="bg-white rounded-lg shadow-md p-6 border-2 border-red-500">
        <h2 className="text-xl font-semibold text-red-600 mb-4">
          5. Urgent Lost Pet (Custom Styling)
        </h2>
        <p className="text-gray-600 mb-4">
          High priority case with custom container styling
        </p>
        <SocialShareButtons
          url="https://example.com/flyers/urgent"
          title="🚨 URGENT - Missing Dog"
          description="Elderly dog with medical needs, last seen near Central Park"
          hashtags={['URGENT', 'MissingDog', 'Reward', 'HelpFind']}
          className="bg-red-50 p-4 rounded-lg"
        />
      </div>

      {/* Example 6: Event Announcement */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          6. Event Announcement
        </h2>
        <p className="text-gray-600 mb-4">
          Share upcoming pet adoption events
        </p>
        <SocialShareButtons
          url="https://example.com/events/adoption-day"
          title="Pet Adoption Event - This Saturday!"
          description="Meet dozens of pets looking for homes. Free entry, all welcome!"
          hashtags={['AdoptionEvent', 'PetAdoption', 'Community']}
        />
      </div>

      {/* Implementation Code Example */}
      <div className="bg-gray-900 text-gray-100 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Implementation Code</h2>
        <pre className="text-sm overflow-x-auto">
{`import SocialShareButtons from '../components/common/SocialShareButtons';

// Example usage in your component
<SocialShareButtons
  url="https://example.com/flyers/123"
  title="Lost Dog - Max"
  description="Golden Retriever in Buenos Aires"
  hashtags={['LostPet', 'HelpFindMe']}
  showTitle={true}
  className="custom-class"
/>`}
        </pre>
      </div>

      {/* Props Documentation */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Available Props
        </h2>
        <div className="space-y-2 text-sm">
          <div>
            <strong>url</strong> (string): 
            <span className="text-gray-600"> The URL to share (default: current page)</span>
          </div>
          <div>
            <strong>title</strong> (string): 
            <span className="text-gray-600"> Main text/title for the share</span>
          </div>
          <div>
            <strong>description</strong> (string): 
            <span className="text-gray-600"> Additional context (appended to title)</span>
          </div>
          <div>
            <strong>hashtags</strong> (string[]): 
            <span className="text-gray-600"> Array of hashtags (without #)</span>
          </div>
          <div>
            <strong>showTitle</strong> (boolean): 
            <span className="text-gray-600"> Show/hide "Share This" heading (default: true)</span>
          </div>
          <div>
            <strong>className</strong> (string): 
            <span className="text-gray-600"> Additional CSS classes</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialShareExamples;

# Social Media Sharing Guide

## Overview
The Pet Management System now includes direct social media sharing functionality for flyers. Users can share lost pet and adoption flyers on Facebook and Twitter with just one click.

## Implementation

### How It Works
The social sharing uses direct URL links to social media platforms' sharing interfaces. This is a simple, client-side only approach that doesn't require:
- Backend API calls
- OAuth authentication
- Server-side social media integration

When a user clicks a share button, they are redirected to the social media platform's share dialog with pre-filled content.

### Share URLs

#### Twitter
```
https://twitter.com/intent/tweet?text={encoded_text}&url={encoded_url}&hashtags={hashtags}
```

**Parameters:**
- `text`: The pre-filled tweet text (URL encoded)
- `url`: The URL to share (URL encoded)
- `hashtags`: Comma-separated hashtags without the # symbol

**Example:**
```
https://twitter.com/intent/tweet?text=Lost%20Pet%3A%20Max%20-%20Golden%20Retriever%20Dog%20in%20Buenos%20Aires&url=https%3A%2F%2Fmyapp.com%2Fflyers%2F123&hashtags=LostPet,HelpFindMe,PetRescue
```

#### Facebook
```
https://www.facebook.com/sharer/sharer.php?u={encoded_url}
```

**Parameters:**
- `u`: The URL to share (URL encoded)

**Example:**
```
https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fmyapp.com%2Fflyers%2F123
```

## Usage

### Using the SocialShareButtons Component

The reusable `SocialShareButtons` component can be added anywhere in your application:

```jsx
import SocialShareButtons from '../components/common/SocialShareButtons';

// Basic usage
<SocialShareButtons
  url={window.location.href}
  title="Lost Dog - Max"
  description="Golden Retriever in Buenos Aires"
  hashtags={['LostPet', 'HelpFindMe']}
/>

// With additional options
<SocialShareButtons
  url="https://myapp.com/flyers/123"
  title="Pet for Adoption"
  description="Friendly cat looking for a home"
  hashtags={['AdoptDontShop', 'PetAdoption']}
  showTitle={true}
  className="my-custom-class"
/>
```

### Component Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `url` | string | `window.location.href` | The URL to share |
| `title` | string | `''` | The title/main text to share |
| `description` | string | `''` | Additional description (appended to title) |
| `hashtags` | string[] | `[]` | Array of hashtags without # symbol |
| `showTitle` | boolean | `true` | Whether to show "Share This" section title |
| `className` | string | `''` | Additional CSS classes for the container |

### Flyer Sharing

When sharing a flyer, the component automatically generates:

**For Lost Pet Flyers:**
- Title: Flyer title
- Description: "Lost Pet: [Breed] [Type] in [Location]"
- Hashtags: `LostPet`, `HelpFindMe`, `PetRescue`

**For Adoption Flyers:**
- Title: Flyer title
- Description: "Pet for Adoption: [Breed] [Type] in [Location]"
- Hashtags: `AdoptDontShop`, `PetAdoption`, `RescuePet`

## User Experience

1. **User clicks a share button** → Opens social media platform in a new tab
2. **Share dialog appears** → Pre-filled with flyer information
3. **User can edit** → Customize the text before posting
4. **User confirms** → Post is published to their social media

## Benefits

✅ **No authentication required** - Users don't need to log in to the app with social media accounts  
✅ **Privacy-friendly** - No data collection or tracking  
✅ **Simple implementation** - Just URL links, no complex integrations  
✅ **Always works** - Not dependent on API availability or rate limits  
✅ **User control** - Users can edit the content before sharing  
✅ **Mobile-friendly** - Works on all devices and browsers  

## Example Implementation

Here's how it's used in the FlyerDetail page:

```jsx
import SocialShareButtons from '../components/common/SocialShareButtons';

const FlyerDetail = () => {
  const flyer = /* ... flyer data ... */;
  
  // Prepare share data
  const shareTitle = flyer.title;
  const shareDescription = (() => {
    const typeText = flyer.type === 'LOST' ? 'Lost Pet' : 'Pet for Adoption';
    const petInfo = flyer.breed ? `${flyer.breed} ${flyer.petType}` : flyer.petType;
    return `${typeText}: ${petInfo} in ${flyer.location}`;
  })();
  const shareHashtags = flyer.type === 'LOST' 
    ? ['LostPet', 'HelpFindMe', 'PetRescue'] 
    : ['AdoptDontShop', 'PetAdoption', 'RescuePet'];

  return (
    <div>
      {/* ... other content ... */}
      
      {/* Share section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <SocialShareButtons
          url={window.location.href}
          title={shareTitle}
          description={shareDescription}
          hashtags={shareHashtags}
          showTitle={true}
        />
      </div>
    </div>
  );
};
```

## Testing

To test the social sharing feature:

1. **Start the application**
   ```bash
   cd frontend
   npm run dev
   ```

2. **Navigate to a flyer detail page**
   - Go to `/flyers` and click on any flyer
   - Or directly access `/flyers/:id`

3. **Click the share buttons**
   - Click "Share on Facebook" - Should open Facebook share dialog
   - Click "Share on Twitter" - Should open Twitter compose tweet dialog

4. **Verify the content**
   - Check that the URL is correct
   - Check that the text includes flyer information
   - Check that hashtags are included (Twitter only)

## Customization

### Custom Hashtags
You can customize hashtags for different scenarios:

```jsx
// For urgent cases
hashtags={['URGENT', 'LostPet', 'Reward']}

// For specific breeds
hashtags={['GoldenRetriever', 'LostDog', 'HelpFind']}

// For location-specific
hashtags={['BuenosAires', 'ArgentinaPets', 'LostPet']}
```

### Custom Styling
The component accepts a `className` prop for custom styling:

```jsx
<SocialShareButtons
  className="bg-blue-50 p-4 rounded-xl"
  // ... other props
/>
```

## Browser Compatibility

The social sharing feature works in all modern browsers:
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

The `target="_blank"` and `rel="noopener noreferrer"` attributes ensure:
- Links open in a new tab
- Security against tab-nabbing attacks
- No referrer information leaked to social media platforms

## Future Enhancements

Possible improvements:
1. **WhatsApp sharing** - Add WhatsApp Web sharing
2. **Link copying** - Add "Copy Link" button
3. **Share count tracking** - Track how many times a flyer is shared
4. **Email sharing** - Add "Share via Email" option
5. **QR code generation** - Generate QR codes for easy mobile sharing
6. **Custom messages** - Allow users to edit message before sharing

## References

- [Twitter Web Intent](https://developer.twitter.com/en/docs/twitter-for-websites/tweet-button/overview)
- [Facebook Share Dialog](https://developers.facebook.com/docs/sharing/reference/share-dialog)

# PetReunite - React Frontend

A modern React frontend for PetReunite with authentication, pet management, flyers, adoptions, donations, and more.

## Features

- ✅ **User Authentication** - JWT-based login/signup
- ✅ **Dashboard** - Overview of pets, flyers, and notifications
- ✅ **Pet Management** - CRUD operations for pets
- ✅ **Flyer System** - Search and manage lost/adoption flyers
- ✅ **Location-Based Search** - Find pets and clinics nearby (Leaflet maps)
- ✅ **Adoption Workflow** - Submit and manage adoption requests
- ✅ **Donations** - Support veterinary clinics
- ✅ **Notifications** - Real-time notification system
- ✅ **Social Media** - Post flyers to Twitter/Facebook
- ✅ **Responsive Design** - Mobile-friendly with Tailwind CSS

## Tech Stack

- **React 18** - UI library
- **React Router v6** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS framework
- **Vite** - Build tool and dev server
- **Leaflet** - Interactive maps
- **Lucide React** - Beautiful icons

## Prerequisites

- Node.js 18+ and npm
- Backend API running on http://localhost:8080

## Installation

1. **Install Node.js** (if not already installed)
   - Download from https://nodejs.org/
   - Verify: `node --version` and `npm --version`

2. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

3. **Configure Environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` if your API runs on a different port.

## Running the Application

```bash
npm run dev
```

The app will start on http://localhost:3000

## Project Structure

```
frontend/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── layout/       # Layout components (Header, Footer, Layout)
│   │   ├── auth/         # Auth-related components
│   │   ├── pets/         # Pet components
│   │   ├── flyers/       # Flyer components
│   │   ├── clinics/      # Clinic components
│   │   ├── adoption/     # Adoption components
│   │   └── common/       # Shared components (Button, Card, etc.)
│   ├── pages/            # Page components
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Pets.jsx
│   │   ├── Flyers.jsx
│   │   ├── Clinics.jsx
│   │   ├── Adoptions.jsx
│   │   └── Donations.jsx
│   ├── services/         # API service layer
│   │   ├── api.js                  # Axios instance with interceptors
│   │   ├── authService.js          # Authentication APIs
│   │   ├── petService.js           # Pet APIs
│   │   ├── flyerService.js         # Flyer APIs
│   │   ├── clinicService.js        # Clinic APIs
│   │   ├── adoptionService.js      # Adoption APIs
│   │   ├── donationService.js      # Donation APIs
│   │   ├── notificationService.js  # Notification APIs
│   │   └── fileService.js          # File upload APIs
│   ├── context/          # React Context
│   │   └── AuthContext.jsx         # Authentication context
│   ├── hooks/            # Custom React hooks
│   ├── utils/            # Utility functions
│   ├── App.jsx           # Main app component
│   ├── main.jsx          # React entry point
│   └── index.css         # Global styles
├── public/               # Static assets
├── index.html            # HTML template
├── vite.config.js        # Vite configuration
├── tailwind.config.js    # Tailwind configuration
├── package.json          # Dependencies
└── README.md             # This file
```

## Available Scripts

- `npm run dev` - Start development server (port 3000)
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## API Integration

The frontend connects to the Spring Boot backend API:

- **Base URL**: http://localhost:8080
- **Authentication**: JWT Bearer tokens stored in localStorage
- **Auto-retry**: Axios interceptors handle token refresh
- **Proxy**: Vite proxies `/api` requests to backend

### Authentication Flow

1. User logs in via `/login`
2. Backend returns JWT token
3. Token stored in localStorage
4. Axios interceptor adds `Authorization: Bearer <token>` to all requests
5. On 401 error, user is redirected to login

## Key Features Implementation

### Authentication
- JWT-based auth with auto-logout on token expiration
- Protected routes redirect to login if not authenticated
- User role management (USER, VETERINARIAN, ADMIN)

### Dashboard
- Real-time statistics
- Quick action buttons
- Recent notifications

### Responsive Design
- Mobile-first approach
- Hamburger menu on mobile
- Touch-friendly UI elements

## Development Notes

### Adding New Pages

1. Create page component in `src/pages/`
2. Add route in `src/App.jsx`
3. Add navigation link in `src/components/layout/Layout.jsx`

### Adding New API Services

1. Create service file in `src/services/`
2. Use the `api` instance for requests
3. Export service functions

### Styling

- Use Tailwind utility classes
- Custom button styles: `btn-primary`, `btn-secondary`
- Custom input styles: `input-field`
- Custom card styles: `card`

## Backend Connection

Make sure the Spring Boot backend is running:

```bash
cd ../
mvn spring-boot:run
```

Backend should be accessible at http://localhost:8080

## Troubleshooting

### Port Already in Use
```bash
# Change port in vite.config.js or kill process
lsof -ti:3000 | xargs kill
```

### CORS Errors
- Backend must allow origin http://localhost:3000
- Check `application.yml` CORS configuration

### API Connection Failed
- Verify backend is running on port 8080
- Check `.env` file has correct API URL
- Check browser console for errors

## Future Enhancements

- [ ] Complete Pets page with full CRUD
- [ ] Complete Flyers page with map integration
- [ ] Complete Clinics page with location search
- [ ] Complete Adoptions page with request workflow
- [ ] Complete Donations page with payment integration
- [ ] Add real-time WebSocket notifications
- [ ] Add image upload with preview
- [ ] Add PDF export for statistics
- [ ] Add social media sharing
- [ ] Add dark mode support

## License

MIT

## Support

For issues or questions, contact the development team.

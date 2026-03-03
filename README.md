# PetReunite

A comprehensive pet management and adoption system built with Java Spring Boot.

## Features

- ✅ User Management (Login/Logout, OAuth with Google)
- ✅ Flyer Management (Lost pets and adoption flyers)
- ✅ Advanced Search with Filters
- ✅ Veterinary Clinic Management
- ✅ Lost Pet Owner Notifications
- ✅ Comments on Flyers
- ✅ Adoption Request Workflow
- ✅ Map-based Location Search
- ✅ Adoption History
- ✅ Pet Management
- ✅ Donations via MercadoPago
- ✅ Email Notifications
- ✅ File Upload (Images)
- ✅ Pagination for all listings
- 🔄 PDF Export for Statistics (planned)
- 🔄 Social Media Integration (Twitter/Facebook) (planned)

## Tech Stack

- **Backend**: Java 17, Spring Boot 3.2.1
- **Database**: PostgreSQL (H2 for development)
- **Security**: Spring Security, JWT, OAuth2
- **Email**: Spring Mail
- **File Storage**: Local file system
- **Payment**: MercadoPago SDK
- **Build Tool**: Maven

## Prerequisites

- Java 17 or higher
- Maven 3.6+
- PostgreSQL 12+ (or use H2 for development)
- SMTP server access (Gmail recommended)

## Installation

1. **Clone the repository**
   ```bash
   cd "Lab 1"
   ```

2. **Configure environment variables**
   ```bash
   cp .env.template .env
   # Edit .env with your actual credentials
   ```

3. **Update application.yml**
   - Configure database connection
   - Set up email credentials
   - Configure OAuth2 providers
   - Set MercadoPago keys

4. **Create database**
   ```sql
   CREATE DATABASE petmanagement;
   ```

5. **Build the project**
   ```bash
   mvn clean install
   ```

6. **Run the application**
   ```bash
   mvn spring-boot:run
   ```

The application will start on `http://localhost:8080`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Flyers
- `GET /api/flyers` - List all flyers
- `GET /api/flyers/{id}` - Get flyer by ID
- `GET /api/flyers/my-flyers` - Get current user's flyers
- `GET /api/flyers/search` - Search flyers with filters
- `GET /api/flyers/nearby` - Find nearby flyers by location
- `POST /api/flyers` - Create new flyer
- `PUT /api/flyers/{id}` - Update flyer
- `DELETE /api/flyers/{id}` - Delete flyer
- `POST /api/flyers/{id}/contact` - Contact flyer owner

### Notifications
- `GET /api/notifications` - Get user notifications
- `GET /api/notifications/unread-count` - Get unread count
- `PATCH /api/notifications/{id}/read` - Mark as read
- `PATCH /api/notifications/mark-all-read` - Mark all as read

### File Upload
- `POST /api/files/upload` - Upload single file
- `POST /api/files/upload-multiple` - Upload multiple files

## Database Schema

The system includes the following main entities:

- **User**: User accounts with roles (USER, VETERINARIAN, ADMIN)
- **VeterinaryClinic**: Clinic information and slot management
- **Pet**: User's pets with medical history
- **Flyer**: Lost/adoption flyers with location
- **Comment**: Comments on flyers
- **Notification**: System notifications
- **AdoptionRequest**: Adoption request workflow
- **Donation**: Donations to clinics
- **AdoptionHistory**: Historical adoption records

## Configuration

### Database
For development, you can use H2 (in-memory database). Update `application.yml`:

```yaml
spring:
  datasource:
    url: jdbc:h2:mem:petmanagement
    driver-class-name: org.h2.Driver
  h2:
    console:
      enabled: true
```

### Email
Configure your email provider in `application.yml`:

```yaml
spring:
  mail:
    host: smtp.gmail.com
    port: 587
    username: ${MAIL_USERNAME}
    password: ${MAIL_PASSWORD}
```

For Gmail, you need to generate an [App Password](https://support.google.com/accounts/answer/185833).

### Google OAuth
1. Create a project in [Google Cloud Console](https://console.cloud.google.com/)
2. Enable Google+ API
3. Create OAuth 2.0 credentials
4. Add authorized redirect URI: `http://localhost:8080/login/oauth2/code/google`
5. Update `application.yml` with your client ID and secret

## Development

### Running Tests
```bash
mvn test
```

### Building for Production
```bash
mvn clean package
java -jar target/pet-management-system-1.0.0.jar
```

## Project Structure

```
src/main/java/com/petmanagement/
├── config/             # Configuration classes
├── controller/         # REST controllers
├── dto/               # Data Transfer Objects
├── model/             # Entity models
├── repository/        # JPA repositories
├── security/          # Security configuration
├── service/           # Business logic
└── PetManagementApplication.java
```

## Future Enhancements

- [ ] PDF export for adoption statistics
- [ ] Full Twitter/Facebook integration
- [ ] Real-time notifications with WebSocket
- [ ] Mobile app (React Native)
- [ ] Admin dashboard
- [ ] Advanced analytics
- [ ] Multi-language support
- [ ] SMS notifications

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For questions or issues, please open an issue on GitHub or contact the development team.

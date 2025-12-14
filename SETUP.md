# Audio System Setup Guide

## Prerequisites

- Node.js 18+ 
- PostgreSQL 15+
- Docker & Docker Compose (optional)
- Expo CLI (for mobile development)

## Quick Start with Docker

1. **Clone and setup:**
```bash
git clone <repository>
cd audio-system
```

2. **Start all services:**
```bash
docker-compose up -d
```

3. **Access applications:**
- Backend API: http://localhost:3001
- Web Dashboard: http://localhost:3000  
- Admin Panel: http://localhost:3002
- Mobile App: Use Expo CLI in mobile-app directory

## Manual Setup

### 1. Database Setup

```bash
# Install PostgreSQL and create database
createdb audio_system

# Or use Docker for PostgreSQL only
docker run --name postgres-audio -e POSTGRES_DB=audio_system -e POSTGRES_USER=audio_user -e POSTGRES_PASSWORD=audio_password -p 5432:5432 -d postgres:15
```

### 2. Backend API Setup

```bash
cd backend-api
cp .env.example .env
# Edit .env with your database credentials and API keys
npm install
npm run build
npm run dev
```

### 3. Web Dashboard Setup

```bash
cd web-dashboard
npm install
npm run dev
```

### 4. Admin Panel Setup

```bash
cd admin-panel  
npm install
npm run dev
```

### 5. Mobile App Setup

```bash
cd mobile-app
npm install
npx expo start
```

## Environment Configuration

### Backend API (.env)

```env
# Database
DATABASE_URL=postgresql://audio_user:audio_password@localhost:5432/audio_system

# JWT Secrets (change in production)
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-token-secret

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Twilio (for OTP)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=your-twilio-phone-number

# AWS (optional)
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_S3_BUCKET=audio-system-files

# Storage
STORAGE_TYPE=local # or 'aws'
UPLOAD_DIR=./uploads
```

## Initial Setup Steps

### 1. Initialize Database

The database tables will be created automatically when the backend starts. You can also run:

```bash
cd backend-api
npm run init-db
```

### 2. Create First Enterprise (Admin Panel)

1. Access admin panel: http://localhost:3002
2. Go to "Create Enterprise" tab
3. Fill in enterprise details and admin credentials
4. This creates the first enterprise account for web dashboard access

### 3. Test Mobile App

1. Start Expo: `cd mobile-app && npx expo start`
2. Use Expo Go app on your phone or iOS/Android simulator
3. Register a new user account
4. Complete phone verification (OTP will be logged in development)

## Production Deployment

### Environment Variables

Update all `.env` files with production values:
- Strong JWT secrets
- Production database URLs
- Real Twilio credentials
- AWS credentials for file storage
- CORS origins for your domains

### Security Checklist

- [ ] Change all default passwords and secrets
- [ ] Enable HTTPS for all services
- [ ] Configure proper CORS origins
- [ ] Set up rate limiting
- [ ] Enable database SSL
- [ ] Configure file upload limits
- [ ] Set up monitoring and logging

### Scaling Considerations

- Use AWS S3 or similar for file storage
- Set up Redis for session management
- Configure load balancer for multiple API instances
- Use CDN for static assets
- Set up database read replicas

## API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/verify-otp` - Phone verification  
- `POST /api/auth/login` - User login
- `POST /api/enterprise/login` - Enterprise login

### Audio Endpoints

- `POST /api/audio/upload` - Upload audio file
- `GET /api/audio/categories` - Get categories
- `POST /api/audio/calculate-price` - Calculate pricing

### Enterprise Endpoints

- `GET /api/enterprise/dashboard` - Dashboard data
- `GET /api/enterprise/audio` - Audio files with filters
- `POST /api/enterprise/batch-download` - Batch download

## Troubleshooting

### Common Issues

1. **Database connection failed**
   - Check PostgreSQL is running
   - Verify DATABASE_URL in .env
   - Ensure database exists

2. **File upload fails**
   - Check UPLOAD_DIR permissions
   - Verify file size limits
   - Check available disk space

3. **OTP not working**
   - Verify Twilio credentials
   - Check phone number format
   - In development, OTP is logged to console

4. **Google Auth fails**
   - Verify Google OAuth credentials
   - Check redirect URLs in Google Console
   - Ensure client ID matches frontend

### Logs

- Backend logs: `backend-api/logs/`
- Docker logs: `docker-compose logs [service-name]`
- Mobile logs: Expo DevTools console

## Support

For issues and questions:
1. Check logs for error details
2. Verify environment configuration
3. Test with minimal setup first
4. Check network connectivity between services
# 🎵 Audio System - Complete Platform

A comprehensive audio management platform with mobile app, enterprise dashboard, and admin panel.

## 🚀 Features

### 📱 Mobile App (React Native + Expo)
- User registration with Google OAuth + Phone OTP
- Audio file upload (up to 10 hours, 115MB)
- Personal dashboard and file management
- Real-time upload progress tracking

### 🌐 Enterprise Web Dashboard (Next.js)
- Company login and management
- Batch audio file downloads
- Analytics and reporting
- Multi-tenant architecture

### ⚙️ Admin Panel (Next.js)
- Enterprise account creation
- Audio categorization system
- ID verification management
- System statistics and monitoring

### 🔧 Backend API (Node.js + Express)
- RESTful API with JWT authentication
- File upload/download handling
- Multi-storage support (Local + AWS S3)
- Rate limiting and security features

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Mobile App    │    │  Web Dashboard  │    │   Admin Panel   │
│  (React Native) │    │    (Next.js)    │    │    (Next.js)    │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────┴───────────┐
                    │     Backend API        │
                    │  (Node.js + Express)   │
                    └─────────────┬───────────┘
                                 │
                    ┌─────────────┴───────────┐
                    │     Database           │
                    │ (PostgreSQL/JSON Demo) │
                    └─────────────────────────┘
```

## 🛠️ Tech Stack

- **Frontend**: React Native (Expo), Next.js, Material-UI
- **Backend**: Node.js, Express.js, TypeScript
- **Database**: PostgreSQL (Production) / JSON Files (Demo)
- **Storage**: AWS S3 / Local Filesystem
- **Authentication**: JWT, Google OAuth 2.0, Twilio OTP
- **Deployment**: Docker, Docker Compose

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI (for mobile app)

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/audio-system.git
cd audio-system
```

### 2. Backend Setup
```bash
cd backend-api
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

### 3. Web Dashboard
```bash
cd web-dashboard
npm install
npm run dev
```

### 4. Admin Panel
```bash
cd admin-panel
npm install
npm run dev
```

### 5. Mobile App
```bash
cd mobile-app
npm install
npx expo start
```

## 🌐 Access Points

- **Backend API**: http://localhost:3001
- **Web Dashboard**: http://localhost:3000
- **Admin Panel**: http://localhost:3002
- **Test Interface**: http://localhost:8080
- **Mobile App**: Expo Go (scan QR code)

## 📱 Demo Credentials

### Enterprise Login
- Email: `admin@debugcompany.com`
- Password: `password123`

### Mobile App
- Any email for registration
- Any 10-digit phone number
- OTP: Any 6-digit number (demo mode)

## 🔧 Configuration

### Environment Variables

Create `.env` files in each component:

**Backend API (.env)**
```env
PORT=3001
JWT_SECRET=your-jwt-secret
DATABASE_URL=your-database-url
GOOGLE_CLIENT_ID=your-google-client-id
TWILIO_ACCOUNT_SID=your-twilio-sid
AWS_ACCESS_KEY_ID=your-aws-key
STORAGE_TYPE=local
```

**Web Dashboard (.env.local)**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## 🐳 Docker Deployment

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 📊 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/verify-otp` - Phone verification
- `POST /api/enterprise/login` - Enterprise login

### Audio Endpoints
- `POST /api/audio/upload` - Upload audio file
- `GET /api/audio/categories` - Get categories
- `POST /api/audio/calculate-price` - Calculate pricing

### Enterprise Endpoints
- `GET /api/enterprise/dashboard` - Dashboard data
- `GET /api/enterprise/audio` - Audio files with filters
- `POST /api/enterprise/batch-download` - Batch download

## 🧪 Testing

### Test Interface
Open `http://localhost:8080` for complete system testing with buttons for all features.

### Manual Testing
1. Create enterprise in admin panel
2. Login to web dashboard with enterprise credentials
3. Register user in mobile app
4. Upload audio files
5. Download files from enterprise dashboard

## 🔒 Security Features

- JWT token authentication
- Rate limiting
- Input validation
- CORS protection
- File upload validation
- Password hashing (bcrypt)
- Multi-tenant data isolation

## 📈 Production Deployment

### Requirements
- PostgreSQL database
- AWS S3 bucket
- Google OAuth credentials
- Twilio account
- SSL certificates

### Steps
1. Configure production environment variables
2. Set up PostgreSQL database
3. Configure AWS S3 storage
4. Set up Google OAuth
5. Configure Twilio for SMS
6. Deploy using Docker or cloud services

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in this repository
- Check the documentation in `/docs` folder
- Review the setup guides in each component

## 🎯 Roadmap

- [ ] Real-time notifications
- [ ] Advanced audio processing
- [ ] Mobile app for iOS/Android stores
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] API rate limiting tiers
- [ ] Webhook integrations

---

**Built with ❤️ for seamless audio management**
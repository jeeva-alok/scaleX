# ScaleX - Admin Dashboard

A professional React admin dashboard for ScaleX - Distributed API Rate Limiting Platform.

## Features

- 🔐 **JWT Authentication** - Secure login with token-based authentication
- 📊 **Real-time Dashboard** - Monitor API requests, traffic patterns, and system health
- 🔑 **API Key Management** - Generate, activate, and deactivate API keys
- ⚙️ **Rate Limit Configuration** - Manage request limits per subscription tier
- 🛡️ **Abuse Monitoring** - Track and manage users exceeding limits
- 👥 **User Management** - Manage users and subscription tiers
- 📈 **Analytics & Charts** - Visualize API performance with Chart.js
- 🎨 **Modern UI** - Beautiful, responsive design with Tailwind CSS
- 🐳 **Docker Ready** - Production-ready Docker setup included

## Tech Stack

- **Frontend Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **State Management**: Context API
- **Charts**: Chart.js & Recharts
- **Icons**: Lucide React
- **Server**: Nginx (Production)

## Project Structure

```
scalex-ui/
├── src/
│   ├── components/
│   │   ├── Alert.jsx
│   │   ├── FormElements.jsx
│   │   ├── Header.jsx
│   │   ├── Loading.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── Sidebar.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── hooks/
│   │   └── useAuth.js
│   ├── layouts/
│   │   └── MainLayout.jsx
│   ├── pages/
│   │   ├── AbuseMonitoring.jsx
│   │   ├── APIKeyManagement.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── RateLimitSettings.jsx
│   │   ├── Signup.jsx
│   │   └── Users.jsx
│   ├── services/
│   │   ├── api.js
│   │   └── axiosClient.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── public/
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── vite.config.js
├── tailwind.config.js
├── package.json
└── index.html
```

## Getting Started

### Prerequisites

- Node.js 16+ (or 18+ recommended)
- npm or yarn
- Docker & Docker Compose (for containerization)

### Installation

1. **Clone the repository**
```bash
cd scalex-ui
```

2. **Install dependencies**
```bash
npm install
```

3. **Create environment file**
```bash
cp .env.example .env
```

4. **Configure API base URL** (edit `.env`)
```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_NAME=ScaleX Admin Dashboard
```

### Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The optimized build will be created in the `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

## Authentication

The dashboard uses JWT (JSON Web Token) for authentication:

- Tokens are stored in `localStorage` as `authToken`
- Tokens are automatically attached to API requests via Axios interceptors
- Invalid tokens automatically redirect to login
- Login/Signup pages handle user registration and authentication

### Demo Credentials

```
Email: demo@scalex.com
Password: Demo@1234
```

## API Integration

All API calls go through the centralized service layer in `src/services/api.js`:

- **Dashboard Service**: Fetch stats, traffic data, top users
- **API Key Service**: Manage API keys
- **Rate Limit Service**: Configure limits per tier
- **Abuse Monitor Service**: Detect and manage abuse
- **User Service**: Manage users and tiers

### Axios Interceptors

The axios client automatically:
- Adds JWT tokens to request headers
- Handles 401 responses by redirecting to login
- Sets proper timeout (10 seconds)

## Docker Deployment

### Build Docker Image

```bash
docker build -t scalex-ui:latest .
```

### Run with Docker Compose

```bash
docker-compose up -d
```

This starts:
- ScaleX UI (Nginx) on port 3000
- MongoDB on port 27017
- API Backend on port 8000

### Docker Environment Variables

Configure in `docker-compose.yml`:
```yaml
environment:
  - VITE_API_BASE_URL=http://api-backend:8000/api
```

## Key Features Explained

### 📊 Dashboard
- Display total API requests and rejected requests
- Show active users and response time metrics
- Interactive line chart for traffic patterns
- Table of recent rate limit violations
- Top users ranked by request count

### 🔑 API Key Management
- Generate new API keys with custom names
- Display masked API keys (with show/hide toggle)
- Copy API key to clipboard
- Activate/deactivate API keys
- Delete unused keys
- View creation date

### ⚙️ Rate Limit Settings
- Configure limits for 4 subscription tiers (Free, Standard, Premium, Enterprise)
- Set per-minute, per-hour, and per-day limits
- Configure concurrent connection limits
- Advanced throttling options
- View limit summary table

### 🛡️ Abuse Monitoring
- Real-time abuse detection with severity levels
- Filter by severity (Critical, High, Medium, Low)
- Search users by email
- Block/unblock abusive users
- View violation details
- Statistics dashboard

### 👥 User Management
- List all users with pagination
- Filter by tier and status
- Change user subscription tier
- Track request count and activity
- View creation and last active dates

## Styling

The application uses **Tailwind CSS** for styling with custom configuration:

- Primary color: Blue (#3B82F6)
- Secondary color: Gray (#1F2937)
- Accent color: Green (#10B981)
- Danger color: Red (#EF4444)

Custom utility classes:
- `.badge` - Badge styling
- `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-danger`
- `.card` - Card container
- `.input` - Form input styling

## Performance Optimizations

- Route-based code splitting
- Lazy loading of components
- Gzip compression in Nginx
- Static asset caching (1 year for images, CSS, JS)
- Health checks for container resilience
- Optimized bundle size with Vite

## Security Features

- JWT token-based authentication
- Secure password handling
- CORS support
- XSS protection headers
- Content Security Policy
- Input validation on forms
- Protected routes with authentication checks
- Automatic token refresh on 401

## Error Handling

- Centralized error handling with Alert component
- Loading states during data fetches
- Graceful fallbacks with demo data
- User-friendly error messages
- Error recovery options

## Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit your changes (`git commit -m 'Add amazing feature'`)
3. Push to the branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

## Deployment

### Vercel (Recommended for React)
```bash
npm run build
# Deploy dist/ folder to Vercel
```

### AWS S3 + CloudFront
```bash
npm run build
# Upload dist/ to S3
# Create CloudFront distribution
```

### Docker (On Any Server)
```bash
docker-compose up -d
```

## Troubleshooting

### Port Already in Use
```bash
# Change port in vite.config.js
server: {
  port: 3001
}
```

### API Connection Issues
- Check `VITE_API_BASE_URL` in `.env`
- Ensure backend server is running
- Check browser console for CORS errors

### Build Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

## License

This project is part of the ScaleX platform. All rights reserved.

## Support

For issues and feature requests, please contact the development team.

---

**Built with ❤️ for ScaleX - Distributed API Rate Limiting Platform**

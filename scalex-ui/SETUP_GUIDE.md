# ScaleX Admin Dashboard - Complete Setup Guide

## Quick Start (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
# Copy example to .env
cp .env.example .env

# Update .env with your backend URL
# VITE_API_BASE_URL=http://localhost:8000/api
```

### 3. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` and login with:
- Email: `demo@scalex.com`
- Password: `Demo@1234`

---

## Project Architecture

### State Management
- **AuthContext**: Manages user authentication state and JWT tokens
- **useState**: Component-level state for forms and UI
- **localStorage**: Persistent JWT token storage

### Service Layer (src/services)
All API communication goes through service modules:
- `axiosClient.js`: Configured Axios instance with interceptors
- `api.js`: Service modules for each feature

```javascript
// Example usage
import { dashboardService } from '../services/api';
const stats = await dashboardService.getStats();
```

### Component Structure

**Layout Components:**
- `MainLayout`: Wrapper with Sidebar + Header
- `Header`: Top navigation with user menu
- `Sidebar`: Navigation menu with routes

**Reusable Components:**
- `ProtectedRoute`: Route guard for authenticated pages
- `Alert`: Toast-like notifications
- `Loading`: Spinners and skeleton loaders
- `FormElements`: Input, Button, Select components

### Pages (src/pages)
Each page is a complete feature:

1. **Login.jsx** - User authentication
2. **Signup.jsx** - User registration
3. **Dashboard.jsx** - Overview with stats and charts
4. **APIKeyManagement.jsx** - CRUD operations for API keys
5. **RateLimitSettings.jsx** - Tier-based configuration
6. **AbuseMonitoring.jsx** - User abuse detection and management
7. **Users.jsx** - User management with pagination

---

## Key Implementation Details

### Authentication Flow

```
1. User submits credentials on Login page
   ↓
2. AuthContext.login() calls /auth/login API
   ↓
3. Backend returns { token, user }
   ↓
4. Token stored in localStorage
   ↓
5. Token added to axios headers via interceptor
   ↓
6. Redirect to /dashboard
```

### API Request Interceptor

```javascript
// Automatically adds Authorization header
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Protected Routes

```javascript
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>
```

If no token exists, redirects to `/login`.

---

## File Naming Conventions

- **Component files**: PascalCase with `.jsx` - `Dashboard.jsx`
- **Utility functions**: camelCase with `.js` - `utils.js`
- **CSS modules**: [filename].module.css
- **Context files**: `.jsx` extension - `AuthContext.jsx`
- **Service files**: `.js` extension - `api.js`

---

## Styling Guide

### Tailwind CSS Usage

**Colors:**
```javascript
bg-blue-600        // Primary blue
bg-gray-50         // Light gray background
text-red-700       // Red text
border-green-200   // Green border
```

**Responsive Classes:**
```javascript
md:flex-row         // Flex-row on medium+ screens
lg:col-span-2       // 2 cols on large+ screens
hidden md:block     // Hide on small, show on medium+
```

**Custom Classes (index.css):**
```css
.card              // Card container
.btn-primary       // Primary button
.badge             // Badge element
.fade-in           // Fade animation
.slide-in          // Slide animation
```

### Creating New Components

```javascript
// components/NewComponent.jsx
export const NewComponent = ({ title, children }) => {
  return (
    <div className="card p-6">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
};
```

---

## API Service Pattern

### Creating a New Service

```javascript
// services/api.js
export const newFeatureService = {
  // GET request
  getItems: async () => {
    try {
      const response = await apiClient.get('/new-feature');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // POST request
  createItem: async (data) => {
    try {
      const response = await apiClient.post('/new-feature', data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};
```

### Using a Service in a Component

```javascript
import { newFeatureService } from '../services/api';

const MyComponent = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await newFeatureService.getItems();
        setData(result);
      } catch (err) {
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <Alert type="error" message={error} />;

  return <div>{/* Render data */}</div>;
};
```

---

## Form Handling Pattern

```javascript
const [formData, setFormData] = useState({
  email: '',
  password: ''
});
const [errors, setErrors] = useState({});
const [loading, setLoading] = useState(false);

const handleSubmit = async (e) => {
  e.preventDefault();
  setErrors({});
  setLoading(true);

  // Validation
  if (!formData.email) {
    setErrors(prev => ({ ...prev, email: 'Email required' }));
    return;
  }

  try {
    const result = await authService.login(formData);
    // Handle success
  } catch (err) {
    setErrors(prev => ({
      ...prev,
      form: err.message
    }));
  } finally {
    setLoading(false);
  }
};

return (
  <form onSubmit={handleSubmit}>
    <Input
      label="Email"
      value={formData.email}
      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
      error={errors.email}
    />
    <Button type="submit" loading={loading}>
      Submit
    </Button>
  </form>
);
```

---

## Docker Setup

### Building Locally

```bash
# Build image
docker build -t scalex-ui:latest .

# Run container
docker run -p 3000:80 scalex-ui:latest

# View logs
docker logs scalex-ui
```

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f scalex-ui

# Rebuild image
docker-compose up -d --build
```

### Environment Variables in Docker

Edit `docker-compose.yml`:
```yaml
environment:
  - VITE_API_BASE_URL=http://api-backend:8000/api
```

---

## Performance Tips

1. **Code Splitting**: Routes automatically split via React Router
2. **Image Optimization**: Use modern formats (WebP)
3. **Lazy Loading**: Load heavy components only when needed
4. **Memoization**: Use React.memo for expensive components
5. **Debouncing**: Debounce search inputs
6. **Caching**: Cache API responses when appropriate

---

## Debugging

### Enable Console Logging

In `src/services/axiosClient.js`:
```javascript
// Log all requests
apiClient.interceptors.request.use(config => {
  console.log('Request:', config);
  return config;
});

// Log all responses
apiClient.interceptors.response.use(response => {
  console.log('Response:', response);
  return response;
});
```

### Check Auth State

In browser console:
```javascript
localStorage.getItem('authToken')
```

### React DevTools

Install [React DevTools browser extension](https://react-devtools-tutorial.vercel.app/) to:
- Inspect component hierarchy
- Monitor state changes
- Trace re-renders
- Profile performance

---

## Common Issues & Solutions

### CORS Error
**Problem**: API requests blocked by CORS
**Solution**: Configure backend to allow frontend origin:
```javascript
// Backend
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

### Token Not Being Sent
**Problem**: API returns 401 Unauthorized
**Solution**: Check token in localStorage and request headers:
```javascript
// In browser console
localStorage.getItem('authToken')

// Check Network tab in DevTools
// Look for Authorization header
```

### Form Not Submitting
**Problem**: Form submit not calling handler
**Solution**: Ensure form has `onSubmit` prop:
```javascript
<form onSubmit={handleSubmit}>
  {/* Form fields */}
</form>
```

### Styles Not Applying
**Problem**: Tailwind classes not working
**Solution**: 
1. Check `tailwind.config.js` content paths
2. Restart dev server after config changes
3. Ensure `src/index.css` imports Tailwind

---

## Deployment Checklist

- [ ] Update API base URL in `.env` with production URL
- [ ] Run `npm run build` and check output
- [ ] Test production build: `npm run preview`
- [ ] Check all links work correctly
- [ ] Verify JWT token handling
- [ ] Test API authentication
- [ ] Review security headers in `nginx.conf`
- [ ] Set up environment variables in deployment platform
- [ ] Configure CORS on backend
- [ ] Set up SSL/TLS certificate
- [ ] Enable gzip compression
- [ ] Set up monitoring and logging

---

## Additional Resources

- [Vite Documentation](https://vitejs.dev)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Axios Documentation](https://axios-http.com)
- [React Router](https://reactrouter.com)
- [Chart.js](https://www.chartjs.org)

---

## Support & Contact

For questions or issues, contact the development team.

---

**Last Updated**: January 2024
**Version**: 1.0.0

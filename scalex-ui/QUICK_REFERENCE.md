# ScaleX Admin Dashboard - Developer Quick Reference

## 🚀 Quick Commands

```bash
# Development
npm install              # Install dependencies
npm run dev             # Start dev server (port 3000)
npm run dev -- --port 3001  # Custom port

# Building
npm run build           # Production build
npm run preview         # Preview production build
npm run lint            # ESLint check

# Docker
docker build -t scalex-ui .        # Build image
docker run -p 3000:80 scalex-ui    # Run container
docker-compose up -d    # Start with Docker Compose
```

---

## 📁 Project Structure Quick Reference

```
src/
├── components/      # Reusable UI components
├── context/        # React Context (Auth)
├── hooks/          # Custom React hooks
├── layouts/        # Page layouts
├── pages/          # Full page components
├── services/       # API service layer
├── App.jsx         # Main app
├── main.jsx        # React DOM entry
└── index.css       # Global styles
```

---

## 🔐 Authentication Reference

### Login Flow
```javascript
import { useAuth } from '../hooks/useAuth';

const { login, loading, error } = useAuth();
const result = await login(email, password);
```

### Protected Routes
```javascript
<Route
  path="/dashboard"
  element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
/>
```

### Get Auth State
```javascript
const { user, token, isAuthenticated } = useAuth();
```

---

## 🎨 Component Patterns

### Creating a Page
```javascript
import { MainLayout } from '../layouts/MainLayout';
import { LoadingSpinner } from '../components/Loading';
import { Alert } from '../components/Alert';
import { Button } from '../components/FormElements';

export const MyPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) return <MainLayout><LoadingSpinner /></MainLayout>;

  return (
    <MainLayout>
      {error && <Alert type="error" message={error} />}
      {/* Page content */}
    </MainLayout>
  );
};
```

### Form Component
```javascript
import { Input, Button } from '../components/FormElements';

export const MyForm = () => {
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // API call
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input label="Field" value={formData.field} 
        onChange={(e) => setFormData({ ...formData, field: e.target.value })} />
      <Button type="submit" loading={loading}>Submit</Button>
    </form>
  );
};
```

---

## 🔗 API Service Pattern

### Creating Service
```javascript
// services/api.js
export const myService = {
  getItems: async () => {
    try {
      const response = await apiClient.get('/items');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  createItem: async (data) => {
    try {
      const response = await apiClient.post('/items', data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};
```

### Using Service
```javascript
import { myService } from '../services/api';

const items = await myService.getItems();
```

---

## 🎯 Tailwind CSS Quick Reference

### Common Classes
```javascript
// Layout
flex, grid, block, inline-block, hidden

// Spacing
p-4 (padding), m-4 (margin), gap-4, space-y-4

// Colors
bg-blue-600, text-gray-900, border-gray-200

// Sizing
w-full, w-1/2, h-12, max-w-md

// Typography
text-lg, font-bold, font-medium, text-center

// Responsive
md:flex-row, lg:col-span-2, hidden md:block

// Hover/State
hover:bg-gray-100, focus:ring-2, disabled:opacity-50
```

---

## 📊 Common Patterns

### Data Fetching with Loading
```javascript
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');

useEffect(() => {
  const fetch = async () => {
    try {
      const result = await service.getData();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  fetch();
}, []);
```

### Multi-state Form
```javascript
const [form, setForm] = useState({
  email: '',
  password: ''
});
const [errors, setErrors] = useState({});

const update = (field, value) => {
  setForm(prev => ({ ...prev, [field]: value }));
};

const setError = (field, message) => {
  setErrors(prev => ({ ...prev, [field]: message }));
};
```

### Conditional Rendering
```javascript
{loading && <LoadingSpinner />}
{error && <Alert type="error" message={error} />}
{!loading && !error && data && <Content />}
```

---

## 🐛 Debugging Tips

### Check Auth
```javascript
// In console
localStorage.getItem('authToken')
```

### Check API Call
```javascript
// DevTools → Network tab
// Look for API requests and responses
```

### React DevTools
```javascript
// Check component state and props
// Search for component by name
// Check hooks state
```

### Console Logging
```javascript
console.log('Debug:', data);           // Info
console.warn('Warning:', issue);       // Warning
console.error('Error:', error);        // Error
```

---

## 🛠️ Common Issues

### API Returns 401
```javascript
// Check token
localStorage.getItem('authToken')

// Token might be expired
// Logout and login again
```

### Styles Not Applying
```bash
# Clear dev server cache
# npm run dev

# Or restart server
```

### Component Not Re-rendering
```javascript
// Check dependencies in useEffect
// Ensure state updates trigger re-render
// Use React DevTools to check
```

---

## 📦 Dependencies

```json
{
  "react": "18.2.0",
  "react-router-dom": "6.20.0",
  "axios": "1.6.2",
  "tailwindcss": "3.3.6",
  "chart.js": "4.4.1",
  "lucide-react": "0.292.0"
}
```

---

## 🚢 Deployment Quick

```bash
# Build
npm run build

# Test build
npm run preview

# Docker
docker build -t scalex-ui .
docker run -p 3000:80 scalex-ui

# Docker Compose
docker-compose up -d
```

---

## 📝 File Naming

- Pages: PascalCase.jsx → `Dashboard.jsx`
- Components: PascalCase.jsx → `Header.jsx`
- Utilities: camelCase.js → `helpers.js`
- Styles: CSS/Tailwind in .jsx files
- Services: camelCase.js → `api.js`

---

## 🎯 Route Structure

```javascript
/                    → Login/Signup
/dashboard          → Dashboard (protected)
/api-keys          → API Key Management (protected)
/rate-limits       → Rate Limit Settings (protected)
/abuse-monitor     → Abuse Monitoring (protected)
/users             → User Management (protected)
```

---

## 🔒 Environment Variables

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_NAME=ScaleX Admin Dashboard
```

Access in code:
```javascript
import.meta.env.VITE_API_BASE_URL
```

---

## 📈 Performance Checklist

- [ ] Bundle size < 500KB (gzipped)
- [ ] Lighthouse score > 80
- [ ] No console errors
- [ ] No memory leaks
- [ ] Fast API responses
- [ ] Optimized images
- [ ] Code splitting enabled

---

## 🔒 Security Checklist

- [ ] JWT stored in localStorage
- [ ] Token sent in Authorization header
- [ ] HTTPS in production
- [ ] CORS properly configured
- [ ] No hardcoded credentials
- [ ] Input validation on forms
- [ ] Error messages don't leak data

---

## 💡 Pro Tips

1. **Use React DevTools** for debugging
2. **Check Network tab** for API issues
3. **Use ESLint** to catch errors early
4. **Test on mobile** for responsiveness
5. **Use browser shortcuts**: F12 (DevTools), Ctrl+Shift+C (Inspector)
6. **Cache busting**: Add `?v=1` to imports for CSS changes
7. **Environment-specific configs**: Create multiple .env files

---

## 📞 Getting Help

1. Check browser console for errors
2. Check network tab (DevTools F12)
3. Review logs in terminal
4. Check API_SPECIFICATION.md
5. Review SETUP_GUIDE.md
6. Check similar components in codebase

---

**Quick Reference Last Updated**: January 2024

*Keep this handy! 📌*

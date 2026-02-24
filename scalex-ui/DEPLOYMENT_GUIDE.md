# ScaleX Admin Dashboard - Deployment Guide

## Table of Contents
1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Local Development Setup](#local-development-setup)
3. [Building for Production](#building-for-production)
4. [Docker Deployment](#docker-deployment)
5. [Cloud Deployment Options](#cloud-deployment-options)
6. [Environment Configuration](#environment-configuration)
7. [Monitoring & Logging](#monitoring--logging)
8. [Troubleshooting](#troubleshooting)

---

## Pre-Deployment Checklist

### Code Quality
- [ ] All code follows ESLint rules (`npm run lint`)
- [ ] No console.log statements in production code
- [ ] No hardcoded credentials or API keys
- [ ] All dependencies are up to date
- [ ] No security vulnerabilities (`npm audit`)

### Functionality
- [ ] All pages load correctly
- [ ] Authentication flow works end-to-end
- [ ] API integration tested with real backend
- [ ] Forms validate correctly
- [ ] Error messages display properly
- [ ] Loading states appear
- [ ] Mobile responsive design tested

### Performance
- [ ] Build completes without warnings
- [ ] Bundle size is optimized
- [ ] Lighthouse score > 80
- [ ] No memory leaks
- [ ] API calls are efficient

### Security
- [ ] JWT token handling is secure
- [ ] HTTPS is configured
- [ ] CORS is properly configured
- [ ] Security headers are set
- [ ] No sensitive data in code

### Documentation
- [ ] README.md is complete
- [ ] API_SPECIFICATION.md is accurate
- [ ] SETUP_GUIDE.md is clear
- [ ] Deployment steps are documented
- [ ] Postman collection (if applicable)

---

## Local Development Setup

### 1. Initial Setup

```bash
# Clone repository
git clone <repository-url>
cd scalex-ui

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Update .env with local backend URL
# VITE_API_BASE_URL=http://localhost:8000/api
```

### 2. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

### 3. Test Authentication

Login with demo credentials:
```
Email: demo@scalex.com
Password: Demo@1234
```

Or create a new account via signup page.

### 4. Verify API Connection

Open browser DevTools → Network tab
- Check that API requests go to correct URL
- Verify Authorization header is present
- Check response status codes

---

## Building for Production

### 1. Build Process

```bash
# Create optimized production build
npm run build

# Output is in dist/ folder
# File size should be < 500KB (gzipped)
```

### 2. Build Verification

```bash
# Preview production build locally
npm run preview

# Visit http://localhost:4173
# Test all functionality
```

### 3. Optimize Assets

```bash
# Check bundle size
npm install -g webpack-bundle-analyzer

# Analyze bundle
webpack-bundle-analyzer dist/stats.json
```

### 4. Version Management

Update version in `package.json`:
```json
{
  "version": "1.0.0"
}
```

---

## Docker Deployment

### Building Docker Image

```bash
# Build image
docker build -t scalex-ui:latest .

# Or with version tag
docker build -t scalex-ui:1.0.0 .

# List images
docker images | grep scalex-ui
```

### Running Docker Container

```bash
# Run container
docker run -d \
  -p 3000:80 \
  --name scalex-ui \
  -e VITE_API_BASE_URL=http://api-backend:8000/api \
  scalex-ui:latest

# Check container status
docker ps | grep scalex-ui

# View logs
docker logs -f scalex-ui

# Stop container
docker stop scalex-ui

# Remove container
docker rm scalex-ui
```

### Docker Compose

```bash
# Start all services
docker-compose up -d

# View status
docker-compose ps

# View logs
docker-compose logs -f scalex-ui

# Stop services
docker-compose down

# Clean up (including volumes)
docker-compose down -v

# Rebuild images
docker-compose up -d --build
```

### Docker Environment Variables

Edit `docker-compose.yml`:
```yaml
services:
  scalex-ui:
    environment:
      - VITE_API_BASE_URL=http://api-backend:8000/api
```

Or pass at runtime:
```bash
docker run -e VITE_API_BASE_URL=http://api:8000/api scalex-ui:latest
```

---

## Cloud Deployment Options

### Vercel (Recommended for React)

1. **Sign up** at https://vercel.com
2. **Connect** GitHub repository
3. **Configure** build settings:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
4. **Set** Environment Variables:
   - `VITE_API_BASE_URL`: Your production API URL
5. **Deploy** (automatic on push to main)

```bash
# Or deploy via CLI
npm install -g vercel
vercel deploy
```

### AWS S3 + CloudFront

1. **Create S3 bucket**:
```bash
aws s3 mb s3://scalex-ui-prod
```

2. **Enable static website hosting**:
```bash
aws s3api put-bucket-website \
  --bucket scalex-ui-prod \
  --website-configuration file://website.json
```

3. **Build and upload**:
```bash
npm run build

aws s3 cp dist s3://scalex-ui-prod --recursive \
  --metadata-directive REPLACE \
  --cache-control max-age=31536000,public \
  --exclude "index.html"

aws s3 cp dist/index.html s3://scalex-ui-prod \
  --metadata-directive REPLACE \
  --cache-control max-age=0,no-cache,no-store,must-revalidate
```

4. **Create CloudFront distribution**:
- Origin: S3 bucket
- Behavior: Compress objects automatically
- Cache: 1 year for assets, 1 hour for index.html

### Google Cloud Run

1. **Build with Cloud Build**:
```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/scalex-ui
```

2. **Deploy to Cloud Run**:
```bash
gcloud run deploy scalex-ui \
  --image gcr.io/PROJECT_ID/scalex-ui \
  --platform managed \
  --region us-central1 \
  --set-env-vars VITE_API_BASE_URL=https://api.scalex.com/api
```

### DigitalOcean App Platform

1. **Connect** GitHub repository
2. **Set** build command: `npm run build`
3. **Set** output directory: `/dist`
4. **Set** environment variables
5. **Deploy**

### Azure Static Web Apps

```bash
npm install -g @azure/static-web-apps-cli

# Build
npm run build

# Deploy
swa deploy --deployment-token <token>
```

---

## Environment Configuration

### Production Environment Variables

Create `.env.production`:
```env
VITE_API_BASE_URL=https://api.scalex.com/api
VITE_APP_NAME=ScaleX Admin Dashboard
NODE_ENV=production
```

### Staging Environment Variables

Create `.env.staging`:
```env
VITE_API_BASE_URL=https://staging-api.scalex.com/api
VITE_APP_NAME=ScaleX Admin Dashboard (Staging)
NODE_ENV=staging
```

### Build with Environment

```bash
# Build for production
npm run build

# Build for staging
VITE_API_BASE_URL=https://staging-api.scalex.com/api npm run build

# Build for development
VITE_API_BASE_URL=http://localhost:8000/api npm run build
```

---

## Monitoring & Logging

### Application Monitoring

1. **Browser Errors**: Set up error tracking
   ```javascript
   // Sentry integration
   import * as Sentry from "@sentry/react";
   Sentry.init({
     dsn: "YOUR_SENTRY_DSN",
     environment: "production"
   });
   ```

2. **Performance Monitoring**: Use Web Vitals
   ```javascript
   import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';
   
   getCLS(console.log);
   getFID(console.log);
   getLCP(console.log);
   ```

### Backend Logs

Monitor Docker containers:
```bash
# View logs
docker logs scalex-ui

# Follow logs
docker logs -f scalex-ui

# Last 100 lines
docker logs --tail 100 scalex-ui

# With timestamps
docker logs -t scalex-ui
```

### Access Logs (Nginx)

View nginx access logs:
```bash
# Inside container
docker exec scalex-ui tail -f /var/log/nginx/access.log

# Check error logs
docker exec scalex-ui tail -f /var/log/nginx/error.log
```

### Health Checks

The application exposes a health endpoint:
```bash
curl http://localhost:3000/health
# Returns: "healthy"
```

For Kubernetes:
```yaml
livenessProbe:
  httpGet:
    path: /health
    port: 80
  initialDelaySeconds: 30
  periodSeconds: 10
```

---

## Troubleshooting

### Issue: Application Not Loading

**Symptoms**: Blank page, 404 errors

**Solutions**:
1. Check browser console for errors
2. Verify VITE_API_BASE_URL is correct
3. Check network tab for failed requests
4. Clear browser cache: `Ctrl+Shift+Delete`
5. Rebuild: `npm run build`

### Issue: API Requests Failing

**Symptoms**: 401, 403, or 500 errors

**Solutions**:
```bash
# Check API endpoint
curl -X GET http://localhost:8000/api/auth/verify \
  -H "Authorization: Bearer YOUR_TOKEN"

# Verify CORS headers
curl -I http://localhost:8000/api

# Check backend logs
docker logs api-backend
```

### Issue: Slow Performance

**Symptoms**: Long page loads, slow interactions

**Solutions**:
1. Check bundle size: `ls -lh dist/assets/`
2. Enable gzip: confirmed in nginx.conf
3. Check API response times
4. Optimize images and assets
5. Use DevTools profiler

### Issue: Authentication Not Working

**Symptoms**: Login fails, redirects to login repeatedly

**Solutions**:
```javascript
// Check token in console
localStorage.getItem('authToken')

// Check request headers
// DevTools → Network → Header → Authorization

// Verify backend token validation
// Check backend logs for JWT errors
```

### Issue: Static Assets Not Loading

**Symptoms**: Missing CSS, images, fonts

**Solutions**:
1. Check build output: `ls -la dist/`
2. Verify nginx configuration
3. Check file permissions
4. Clear nginx cache
5. Restart container

### Issue: Docker Container Exiting

**Symptoms**: Container exits immediately

**Solutions**:
```bash
# Check logs
docker logs scalex-ui

# Run with interactive terminal
docker run -it scalex-ui sh

# Check logs for errors
docker logs --tail 50 scalex-ui

# Check container health
docker inspect scalex-ui
```

---

## Performance Optimization Tips

### 1. Enable GZIP Compression
Already configured in `nginx.conf`

### 2. Browser Caching
Set in `nginx.conf`:
```nginx
expires 1y;
add_header Cache-Control "public, immutable";
```

### 3. Code Splitting
Already implemented via React Router

### 4. Image Optimization
- Use modern formats (WebP, AVIF)
- Compress images before upload
- Use lazy loading for images

### 5. Database Queries
- Use pagination
- Index frequently queried fields
- Cache responses when appropriate

### 6. API Optimization
- Use request deduplication
- Cache GET requests
- Implement request batching

---

## Security Best Practices

1. **HTTPS Only**
   - Force HTTP to HTTPS redirect
   - Use valid SSL certificate

2. **Security Headers**
   - Set all security headers (see nginx.conf)
   - Use Content Security Policy
   - Enable HSTS

3. **CORS Configuration**
   - Only allow trusted origins
   - Specify allowed methods and headers

4. **Input Validation**
   - Validate all user inputs
   - Sanitize data before storage
   - Use parameterized queries

5. **Token Management**
   - Use secure storage (not localStorage for sensitive data)
   - Implement token refresh mechanism
   - Set appropriate token expiration

---

## Rollback Procedure

### Docker Rollback
```bash
# Stop current version
docker-compose down

# Checkout previous version
git checkout v1.0.0

# Rebuild and deploy
docker-compose up -d --build
```

### Cloud Rollback (Vercel)
- Vercel automatically versioned
- Go to Deployments → Select previous version → Promote

### S3 Rollback
```bash
# Upload previous build
aws s3 cp previous-dist s3://scalex-ui-prod --recursive

# Invalidate CloudFront
aws cloudfront create-invalidation \
  --distribution-id DISTRIBUTION_ID \
  --paths "/*"
```

---

## Deployment Checklist

- [ ] Code changes approved and merged
- [ ] Version number updated in package.json
- [ ] Build completes without errors
- [ ] No security vulnerabilities
- [ ] All tests pass
- [ ] Environment variables set correctly
- [ ] API endpoints verified
- [ ] SSL certificate valid
- [ ] Backups created
- [ ] Team notified
- [ ] Health checks passing
- [ ] Monitoring alerts configured
- [ ] Rollback plan documented

---

## Emergency Contact

For deployment issues:
- Development Team: [contact info]
- On-call Engineer: [contact info]
- Status Page: https://status.scalex.com

---

**Last Updated**: January 2024
**Version**: 1.0.0

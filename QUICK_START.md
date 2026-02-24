# ScaleX - Complete Platform Quick Start

## 📦 What You Have

A complete **distributed API rate limiting platform** with:
- ✅ **React Admin Dashboard Frontend** (scalex-ui) - COMPLETE
- ✅ **Java/Spring Boot Microservices Backend** (scalex-backend) - COMPLETE
- ✅ **Docker containerization** - All services ready
- ✅ **Production-grade architecture** - Clean separation of concerns

## 🚀 Get Started in 5 Minutes

### Step 1: Start Backend Services

```bash
cd scalex-backend
docker-compose up -d
```

**Wait 30 seconds for all services to be healthy**

Verify all services running:
```bash
docker-compose ps
```

Expected output:
```
scalex-postgres              ✓ Up
scalex-redis                 ✓ Up
scalex-kafka                 ✓ Up
scalex-auth-service          ✓ Up
scalex-rate-limiter-service  ✓ Up
scalex-analytics-service     ✓ Up
scalex-notification-service  ✓ Up
scalex-api-gateway           ✓ Up
```

### Step 2: Start Frontend

Open new terminal:
```bash
cd scalex-ui
npm install
npm run dev
```

Frontend available at: **http://localhost:5173**

### Step 3: Test the System

1. **Open frontend**: http://localhost:5173
2. **Sign up**: Create an account with email/password
3. **Login**: Use your credentials
4. **Generate API Key**: Create a new API key from dashboard
5. **Test Rate Limiting**: 
   - Copy API key
   - Make 101 requests to see rate limit in action
6. **View Analytics**: Check dashboard for statistics

## 📊 Architecture Overview

```
┌─────────────────────────────────────────────┐
│    Frontend (React 18 + Vite)               │
│    http://localhost:5173                    │
│                                             │
│  • User authentication                      │
│  • API key management                       │
│  • Rate limit configuration                 │
│  • Analytics dashboard                      │
└──────────────┬──────────────────────────────┘
               │ HTTP/REST
               ▼
        ┌──────────────┐
        │  API Gateway │ (8000)
        │ (JWT Auth)   │
        └──────┬───────┘
               │
        ┌──────┴──────────────────────────────────┐
        │                                         │
        ▼                ▼                ▼       ▼
    ┌────────┐      ┌──────────┐    ┌────────┐  ┌───────┐
    │  Auth  │      │   Rate   │    │Analytics  │Notif   │
    │Service │      │ Limiter  │    │ Service   │Service │
    │ (8001) │      │ (8002)   │    │ (8003)    │(8004)  │
    └────────┘      └──────────┘    └────────┘  └───────┘
        │               │               │          │
        └───────────────┴───────────────┴──────────┘
                  │
        ┌─────────┴──────────┬──────────┐
        ▼                    ▼          ▼
    PostgreSQL          Redis          Kafka
    (Users, Keys)   (Rate Limits)  (Event Stream)
```

## 🔌 API Endpoints

### Authentication (Public)
```bash
# Sign up
curl -X POST http://localhost:8000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"pass123","firstName":"John","lastName":"Doe"}'

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"pass123"}'
```

### Generate API Key (Protected)
```bash
curl -X POST http://localhost:8000/api/auth/apikey/generate \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Production","description":"My API key"}'
```

### Check Rate Limit
```bash
curl -X POST http://localhost:8000/api/rate-limit/check \
  -H "Content-Type: application/json" \
  -d '{"userId":1,"apiKey":"sk_xxx"}'
```

### View Analytics
```bash
curl -X GET http://localhost:8000/api/analytics/dashboard/1 \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

## 🗄️ Database

PostgreSQL available at:
```
Hostname: localhost
Port: 5432
Username: scalex
Password: scalex123
Database: scalex_db
```

Connect with:
```bash
psql -h localhost -U scalex -d scalex_db
```

## 💾 Cache & Queue

**Redis** (In-Memory Cache for Rate Limiting)
```
Host: localhost:6379
No password (development)
```

**Kafka** (Event Stream)
```
Broker: localhost:9092
Topics: rate-limit-exceeded
```

## 📁 Project Structure

```
ScaleX/
├── scalex-ui/                    # Frontend (React)
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Page components
│   │   ├── services/            # API client services
│   │   ├── context/             # Auth state management
│   │   └── App.jsx
│   ├── Dockerfile
│   └── docker-compose.yml
│
└── scalex-backend/              # Microservices Backend
    ├── auth-service/            # User auth & API keys
    │   ├── src/
    │   │   ├── entity/          # User, ApiKey entities
    │   │   ├── controller/      # REST endpoints
    │   │   ├── service/         # Business logic
    │   │   ├── repository/      # Database access
    │   │   └── security/        # JWT provider
    │   ├── pom.xml
    │   └── Dockerfile
    │
    ├── rate-limiter-service/    # Rate limiting
    │   ├── algorithm/           # Token Bucket, Sliding Window
    │   ├── entity/              # RateLimitConfig
    │   ├── service/             # Rate limiter logic
    │   └── Dockerfile
    │
    ├── analytics-service/       # Metrics & monitoring
    │   ├── entity/              # ApiLog, RejectedRequest
    │   ├── event/               # Kafka consumers
    │   ├── controller/          # Dashboard endpoints
    │   └── Dockerfile
    │
    ├── notification-service/    # Alerts
    │   ├── service/             # Notification logic
    │   └── Dockerfile
    │
    ├── api-gateway/             # Central routing
    │   ├── filter/              # JWT auth filter
    │   ├── config/              # Route configuration
    │   └── Dockerfile
    │
    ├── pom.xml                  # Parent Maven config
    ├── docker-compose.yml       # Full stack orchestration
    ├── README.md                # Backend overview
    ├── INTEGRATION_GUIDE.md      # Frontend-Backend API contracts
    ├── DEPLOYMENT_GUIDE.md       # Production deployment
    └── .gitignore
```

## 🔍 Monitoring

### Service Health
```bash
curl http://localhost:8000/actuator/health      # Gateway
curl http://localhost:8001/actuator/health      # Auth Service
curl http://localhost:8002/actuator/health      # Rate Limiter
curl http://localhost:8003/actuator/health      # Analytics
curl http://localhost:8004/actuator/health      # Notification
```

### View Logs
```bash
docker-compose logs -f auth-service
docker-compose logs -f rate-limiter-service
docker-compose logs -f analytics-service
docker-compose logs -f api-gateway
```

## 🧪 Test Scenarios

### Scenario 1: User Registration & Login

1. Sign up via frontend or API
2. Receive JWT access token
3. Token stored in frontend
4. Automatic refresh when expired

### Scenario 2: Rate Limiting

1. User creates API key
2. External API adds key to request header
3. Rate limiter checks Redis
4. First 100 requests/min → Allowed ✅
5. 101st request → Rejected ⚠️ (429 Too Many Requests)
6. Kafka publishes rate-limit-exceeded event
7. Analytics records the rejection
8. Notification service logs alert

### Scenario 3: Analytics

1. View real-time dashboard
2. See total requests, rejection rate
3. Monitor performance metrics
4. Review rejected request history

## 🐛 Troubleshooting

### Services Won't Start
```bash
# Check Docker daemon
docker ps

# Check port conflicts
lsof -i :8000
lsof -i :8001
lsof -i :5432
lsof -i :6379

# Free up ports if needed
kill -9 <PID>
```

### Database Connection Error
```bash
# PostgreSQL health check
docker exec scalex-postgres pg_isready -U scalex

# Recreate database
docker-compose down
docker volume rm scalex-backend_postgres_data
docker-compose up -d
```

### Redis Issues
```bash
# Redis health check
docker exec scalex-redis redis-cli ping
# Should return: PONG
```

### Frontend Can't Reach Backend
```bash
# Verify gateway is running
docker ps | grep gateway

# Test connectivity
curl http://localhost:8000/api/health

# Check CORS configuration
# See: scalex-backend/api-gateway/src/main/resources/application.yml
```

## 📝 Key Features

### Authentication ✅
- User registration with email/password
- JWT-based access tokens (1 hour)
- Refresh tokens (7 days)
- API key management

### Rate Limiting ✅
- Token Bucket algorithm
- Sliding Window algorithm
- Configurable per-user tiers (Standard/Premium)
- Redis-backed distributed limits

### Analytics ✅
- Real-time request tracking
- Rate limit violation logs
- Dashboard with metrics
- Performance monitoring

### Notifications ✅
- Kafka-driven event system
- Rate limit exceeded alerts
- Extensible notification service

### API Gateway ✅
- Centralized routing
- JWT authentication
- CORS handling
- Public/protected endpoints

## 🚦 Next Steps

1. **Customize**: Modify rate limit tiers in rate-limiter-service
2. **Integrate**: Connect your external APIs using API keys
3. **Monitor**: Set up Prometheus/Grafana for metrics
4. **Deploy**: Use DEPLOYMENT_GUIDE.md for production
5. **Scale**: Add Kubernetes manifests for Horizontal Pod Autoscaling

## 📚 Documentation Files

- **README.md** - Architecture overview & quick reference
- **INTEGRATION_GUIDE.md** - Frontend-Backend API contracts
- **DEPLOYMENT_GUIDE.md** - Production deployment instructions

## 🎯 Common Tasks

### Add New User
```bash
curl -X POST http://localhost:8000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "password123",
    "firstName": "Jane",
    "lastName": "Smith"
  }'
```

### Change Rate Limit Tier
```bash
curl -X POST http://localhost:8000/api/rate-limit/config/update \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "tier": "premium",
    "algorithm": "sliding-window"
  }'
```

### Generate New API Key
```bash
# Replace <TOKEN> with actual JWT
curl -X POST http://localhost:8000/api/auth/apikey/generate \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Staging API Key",
    "description": "For staging environment"
  }'
```

### Check Rate Limit Status
```bash
curl -X POST http://localhost:8000/api/rate-limit/check \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "apiKey": "sk_xxxxx"
  }'
```

## 💡 Tips

- **API Key Format**: `sk_` + UUID (e.g., `sk_550e8400-e29b-41d4-a716-446655440000`)
- **Rate Limits Reset**: Every minute (Token Bucket) or 60-second sliding window
- **Token Expiration**: Access tokens valid for 1 hour, refresh for 7 days
- **Kafka Topics**: Auto-created on first event
- **Redis Keys**: Expire automatically after 24 hours

## 🔐 Security Notes

**Development Only:**
- Weak passwords accepted
- No HTTPS (use in production)
- CORS allows all origins
- JWT secret hardcoded

**Production Changes:**
- Use strong JWT secret
- Enable HTTPS/SSL
- Restrict CORS origins
- Use environment variables for secrets
- Enable database encryption
- Set up WAF rules
- Regular security audits

## 📞 Support

For issues:
1. Check logs: `docker-compose logs <service>`
2. Verify connectivity: `curl http://localhost:8000/actuator/health`
3. Check database: `docker exec scalex-postgres psql -U scalex -d scalex_db -c "SELECT count(*) FROM users;"`

---

**You're all set!** Start building your rate-limited API ecosystem. 🎉

# ScaleX Backend - Integration Guide

## Frontend-Backend Integration

This guide explains how the React frontend ([scalex-ui](../scalex-ui/)) integrates with the ScaleX backend microservices.

## System Architecture

```
┌─────────────────────────────────────────┐
│      React Admin Dashboard (UI)         │  Port: 3000/5173
│   - Login/Signup Pages                  │
│   - API Key Management                  │
│   - Rate Limit Configuration            │
│   - Abuse Monitoring Dashboard          │
│   - Performance Analytics               │
└──────────────┬──────────────────────────┘
               │
               ▼
        ┌──────────────┐
        │  API Gateway │  Port: 8000
        │   (JWT Auth) │
        │   (Routing)  │
        └──────┬───────┘
               │
        ┌──────┴──────────────────────────────────┐
        │                                         │
        ├────────────┬────────────┬──────────┬────┤
        ▼            ▼            ▼          ▼    
    ┌────────┐  ┌─────────┐  ┌──────────┐  ┌───────────┐
    │ Auth   │  │  Rate   │  │Analytics │  │Notification
    │Service │  │ Limiter │  │ Service  │  │ Service
    │(8001)  │  │(8002)   │  │ (8003)   │  │  (8004)
    └────────┘  └─────────┘  └──────────┘  └───────────┘
        ▲            ▲            ▲              ▲
        │            │            │              │
        └────────────┴────────────┴──────────────┘
               │
        ┌──────┴──────────┬─────────────┐
        ▼                 ▼             ▼
    ┌────────┐      ┌───────┐      ┌──────┐
    │ Postgres│     │ Redis │      │Kafka│
    │  DB    │      │Cache  │      │Queue│
    └────────┘      └───────┘      └──────┘
```

## API Endpoints Summary

### Authentication Flow

1. **User Registration**
   ```
   POST http://localhost:8000/api/auth/signup
   {
     "email": "user@example.com",
     "password": "password123",
     "firstName": "John",
     "lastName": "Doe"
   }
   ```
   Returns: `{ accessToken, refreshToken, userId, expiresIn }`

2. **User Login**
   ```
   POST http://localhost:8000/api/auth/login
   {
     "email": "user@example.com",
     "password": "password123"
   }
   ```
   Returns: `{ accessToken, refreshToken, userId, expiresIn }`

3. **Token Refresh**
   ```
   POST http://localhost:8000/api/auth/refresh
   Header: Authorization: Bearer <refreshToken>
   ```

4. **Token Validation**
   ```
   GET http://localhost:8000/api/auth/validate
   Header: Authorization: Bearer <accessToken>
   ```
   Returns: `{ valid, userId, email }`

### API Key Management

1. **Generate API Key**
   ```
   POST http://localhost:8000/api/auth/apikey/generate
   Header: Authorization: Bearer <accessToken>
   Body: { "name": "Production", "description": "Main API key" }
   ```

2. **List API Keys**
   ```
   GET http://localhost:8000/api/auth/apikeys
   Header: Authorization: Bearer <accessToken>
   ```
   Returns: `[{ id, name, keyValue, active, createdAt, expiresAt }]`

3. **Revoke API Key**
   ```
   PUT http://localhost:8000/api/auth/apikey/{keyId}/revoke
   ```

4. **Validate API Key**
   ```
   POST http://localhost:8000/api/auth/apikey/validate
   Body: { "api_key": "sk_xxx" }
   ```
   Returns: `{ valid, userId }`

### Rate Limiting

1. **Check Rate Limit**
   ```
   POST http://localhost:8000/api/rate-limit/check
   Body: { "userId": 1, "apiKey": "sk_xxx" }
   ```
   Returns: `{ allowed, message, remainingRequests }`

2. **Update Configuration**
   ```
   POST http://localhost:8000/api/rate-limit/config/update
   Body: { "userId": 1, "tier": "premium", "algorithm": "token-bucket" }
   ```

### Analytics & Monitoring

1. **Dashboard Statistics**
   ```
   GET http://localhost:8000/api/analytics/dashboard/{userId}
   Header: Authorization: Bearer <accessToken>
   ```
   Returns: `{ totalRequests, rejectedRequests, averageResponseTime, acceptanceRate }`

2. **API Logs (Last 24h)**
   ```
   GET http://localhost:8000/api/analytics/logs/{userId}
   Header: Authorization: Bearer <accessToken>
   ```
   Returns: `[{ id, endpoint, method, statusCode, responseTimeMs, timestamp }]`

3. **Rejected Requests**
   ```
   GET http://localhost:8000/api/analytics/rejected/{userId}
   Header: Authorization: Bearer <accessToken>
   ```
   Returns: `[{ id, userId, apiKey, endpoint, reason, timestamp }]`

## Frontend Configuration

### API Client Setup ([scalex-ui/src/services/api.js](../scalex-ui/src/services/api.js))

```javascript
const API_BASE_URL = 'http://localhost:8000/api';

// Auth endpoints configured
dashboardService.login(email, password)
dashboardService.signup(userData)
dashboardService.getUser(userId, token)

// API Key endpoints
apiKeyService.generateKey(token, name, description)
apiKeyService.listKeys(token)
apiKeyService.revokeKey(token, keyId)
apiKeyService.validateKey(apiKey)

// Rate Limiting endpoints
rateLimitService.checkLimit(userId, apiKey)
rateLimitService.updateConfig(userId, tier, algorithm)

// Analytics endpoints
abuseMonitorService.getDashboard(userId, token)
abuseMonitorService.getLogs(userId, token)
abuseMonitorService.getRejectedRequests(userId, token)
```

## Authentication Flow (JWT)

```
┌────────────┐                           ┌────────────┐
│  Frontend  │                           │   Backend  │
└─────┬──────┘                           └──────┬─────┘
      │                                         │
      ├─ POST /api/auth/login ──────────────►  │
      │ { email, password }                     │
      │                                         │
      │ ◄──── { accessToken, refreshToken } ──┤
      │                                         │
      ├─ Store tokens in localStorage           │
      │                                         │
      ├─ GET /api/analytics/logs/{userId}   ►  │
      │ Header: Authorization: Bearer <token>  │
      │                                         │
      │ ◄──── API Logs ────────────────────────┤
      │                                         │
      ├─ Token expires after 1 hour             │
      │                                         │
      ├─ POST /api/auth/refresh ────────────►  │
      │ Header: Authorization: Bearer <refresh>│
      │                                         │
      │ ◄──── { new accessToken } ─────────────┤
```

## Rate Limiting Algorithms

### Token Bucket Algorithm
- **Tokens**: Refill at constant rate
- **Burst**: Allows short bursts up to bucket size
- **Best for**: API rate limiting
- **Implementation**: Redis Strings + Timestamps

```
Bucket State: 100 tokens
Request comes in:
  - Check if tokens available
  - If yes: Consume 1 token, allow request
  - If no: Reject request, send to Kafka
Refill: 100 tokens/minute
```

### Sliding Window Algorithm
- **Window**: 1-minute sliding window
- **Count**: Requests in current window
- **Best for**: Short-term burst protection
- **Implementation**: Redis Sorted Sets

```
Window: Last 60 seconds
Each request adds timestamp to window
Count requests in window
If count < limit: Allow
If count >= limit: Reject, send to Kafka
Old timestamps auto-expire
```

## Data Flow Example

### Scenario: User Makes API Request

```
1. USER LOGIN
   POST /api/auth/login
   └─ Auth Service generates JWT
   └─ Frontend stores accessToken

2. GENERATE API KEY
   POST /api/auth/apikey/generate
   └─ Auth Service creates new API key
   └─ Stores in PostgreSQL
   └─ Returns sk_xxxx key

3. SETUP RATE LIMITS
   POST /api/rate-limit/config/update
   └─ Rate Limiter Service updates config
   └─ tier: "standard" (100 req/min)
   └─ algorithm: "token-bucket"

4. SEND EXTERNAL API REQUEST (Frontend sends to external API with key)
   Backend: POST /api/rate-limit/check
   Body: { userId: 1, apiKey: "sk_xxxx" }
   └─ Rate Limiter Service checks Redis
   └─ Token bucket has 100 tokens
   └─ Response: { allowed: true }

5. EXTERNAL API CALL SUCCEEDS
   Analytics Service records log
   
6. VIEW DASHBOARD
   GET /api/analytics/dashboard/1
   └─ 100 total requests
   └─ 0 rejected
   └─ 95% acceptance rate

7. 101ST REQUEST IN MINUTE
   └─ Rate Limiter checks: 0 tokens left
   └─ Response: { allowed: false }
   └─ Publishes to Kafka "rate-limit-exceeded"
   └─ Analytics Service consumes event
   └─ Records as rejected request
   └─ Notification Service sends alert
```

## Error Handling

### Common Error Responses

```javascript
// Unauthorized (401)
{ status: 401, message: "Invalid credentials" }

// Token Expired (401)
{ status: 401, message: "Token expired" }

// Rate Limit Exceeded (429)
{ status: 429, message: "Rate limit exceeded", remainingRequests: 0 }

// Not Found (404)
{ status: 404, message: "User not found" }

// Server Error (500)
{ status: 500, message: "Internal server error" }
```

## WebSocket Support (Future)

For real-time dashboard updates, consider implementing:

```
POST /api/analytics/subscribe
Header: Authorization: Bearer <token>
WebSocket: wss://localhost:8000/ws/analytics/{userId}

Subscribe to real-time:
- Rate limit status changes
- New rejected requests
- Performance metrics updates
```

## Security Considerations

### Token Management
- Store `accessToken` in memory or sessionStorage (short-lived)
- Store `refreshToken` in httpOnly cookie (long-lived)
- Clear tokens on logout

### API Key Security
- Never log API keys in console
- Rotate keys periodically
- Revoke unused keys
- Use different keys per environment

### CORS Configuration
- Frontend: http://localhost:3000 or http://localhost:5173
- Backend accepts: `*` (development) or specific origins (production)

## Performance Tuning

### Redis Optimization
```
rate-limiter:
  - Connection pooling enabled
  - Key expiration: Auto 24 hours
  - Batch operations for multiple users

analytics:
  - Partition data by date
  - Archive old logs monthly
  - Use indexing on userId timestamp
```

### Database Optimization
```
PostgreSQL:
  - Indexes on userId, created_at
  - Connection pooling (10-20 connections)
  - Prepared statements via JPA
  - Vacuum maintenance schedule
```

### Kafka Optimization
```
- Partition strategy: userId % partitions
- Consumer group rebalance: 30 seconds
- Message compression: snappy
- Retention: 7 days
```

## Monitoring

### Health Checks
```
GET http://localhost:8000/actuator/health
GET http://localhost:8001/actuator/health
GET http://localhost:8002/actuator/health
GET http://localhost:8003/actuator/health
GET http://localhost:8004/actuator/health
```

### Metrics
```
GET http://localhost:8001/actuator/metrics
- http.server.requests
- jvm.memory.used
- db.postgresql.connections
```

## Development Workflow

1. **Start Backend**
   ```bash
   cd scalex-backend
   docker-compose up -d
   ```

2. **Start Frontend** (in separate terminal)
   ```bash
   cd scalex-ui
   npm install
   npm run dev
   ```

3. **Frontend available at**: http://localhost:5173
4. **Backend available at**: http://localhost:8000
5. **API Gateway routing**: 
   - /api/auth/** → Auth Service
   - /api/rate-limit/** → Rate Limiter Service
   - /api/analytics/** → Analytics Service

## Testing

### Load Testing with Rate Limiter
```bash
# Install Apache Bench
ab -n 150 -c 5 http://localhost:8000/api/rate-limit/check

# Expected: First 100 succeed, next 50 return 429
```

### API Testing with curl
```bash
# Signup
curl -X POST http://localhost:8000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","firstName":"Test","lastName":"User"}'

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

## Troubleshooting

### Frontend can't reach backend
- Check gateway is running: `docker ps | grep gateway`
- Verify CORS is configured
- Check network connectivity: `curl http://localhost:8000/api/health`

### Token validation fails
- Verify JWT_SECRET matches across all services
- Check token hasn't expired
- Ensure Bearer prefix in Authorization header

### Rate limit not working
- Check Redis connectivity
- Verify Kafka broker is healthy
- Check rate limit config exists in PostgreSQL

## Next Steps

1. Implement WebSocket for real-time updates
2. Add email notification integration
3. Create admin dashboard for user management
4. Implement API usage billing
5. Add advanced metrics and reporting
6. Deploy to Kubernetes cluster

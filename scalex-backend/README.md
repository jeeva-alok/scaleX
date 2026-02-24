# ScaleX Backend - Microservices API Rate Limiting Platform

## Overview

ScaleX Backend is a production-grade microservices platform built with Spring Boot 3 and Java 17. It provides:
- **Authentication & Authorization**: JWT-based user and API key management
- **Rate Limiting**: Token Bucket and Sliding Window algorithms with Redis
- **Analytics**: Real-time monitoring and abuse tracking
- **Notifications**: Event-driven alerting system
- **API Gateway**: Centralized routing and security

## Architecture

```
┌─────────────┐
│  API Gateway│ (8000)
│  (JWT Auth) │
└──────┬──────┘
       │
       ├──────────────────┬─────────────────┬──────────────────┐
       │                  │                 │                  │
       ▼                  ▼                 ▼                  ▼
┌─────────────┐  ┌──────────────┐  ┌────────────┐  ┌──────────────────┐
│Auth Service │  │Rate Limiter  │  │ Analytics  │  │ Notification     │
│    (8001)   │  │ Service(8002)│  │(8003)      │  │ Service (8004)   │
│             │  │              │  │            │  │                  │
│• Login      │  │• Token Bucket│  │• API Logs  │  │• Alert System    │
│• Signup     │  │• Sliding Win.│  │• Tracking  │  │• Kafka Events    │
│• API Keys   │  │• Redis Cache │  │• Dashboard │  │• Email Alerts    │
└─────────────┘  └──────────────┘  └────────────┘  └──────────────────┘
       ▲                  ▲                 ▲                  ▲
       │                  │                 │                  │
       └──────────────────┼─────────────────┼──────────────────┘
                          │                 │
                    ┌─────▼─────────┬───────▼──────────┐
                    │               │                  │
                    ▼               ▼                  ▼
              ┌──────────┐    ┌──────────┐      ┌──────────┐
              │PostgreSQL│    │  Redis   │      │  Kafka   │
              │          │    │          │      │          │
              │  Users   │    │  Cache   │      │  Events  │
              │  Config  │    │  Limits  │      │  Streams │
              └──────────┘    └──────────┘      └──────────┘
```

## Quick Start

### Prerequisites
- Java 17+
- Docker & Docker Compose
- Maven 3.8+
- PostgreSQL 15+
- Redis 7+
- Apache Kafka 7.5+

### Local Development (with Docker)

```bash
# Start all services
docker-compose up -d

# Services will be available at:
# API Gateway: http://localhost:8000
# Auth Service: http://localhost:8001
# Rate Limiter: http://localhost:8002
# Analytics: http://localhost:8003
# Notification: http://localhost:8004
# PostgreSQL: localhost:5432 (scalex/scalex123)
# Redis: localhost:6379
# Kafka: localhost:9092
```

### Build Individual Services

```bash
# Build all services
mvn clean install

# Build specific service
cd auth-service
mvn clean package
```

## Services

### 1. Auth Service (Port 8001)
User authentication and API key management.

**Endpoints:**
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/validate` - Validate JWT
- `POST /api/auth/apikey/generate` - Generate API key
- `GET /api/auth/apikeys` - List API keys
- `PUT /api/auth/apikey/{keyId}/revoke` - Revoke key

**Database:** PostgreSQL (users, api_keys tables)

### 2. Rate Limiter Service (Port 8002)
Implements rate limiting algorithms with Redis backend.

**Features:**
- Token Bucket algorithm
- Sliding Window algorithm
- Per-user configurable limits
- Kafka event publishing for exceeded limits

**Endpoints:**
- `POST /api/rate-limit/check` - Check request limit
- `POST /api/rate-limit/config/update` - Update rate limit config

**Cache:** Redis (distributed limit state)

### 3. Analytics Service (Port 8003)
Monitors API usage and tracks rate limit violations.

**Features:**
- Real-time metrics
- Kafka event consumer
- Historical data tracking
- Dashboard data aggregation

**Endpoints:**
- `GET /api/analytics/dashboard/{userId}` - Dashboard stats
- `GET /api/analytics/logs/{userId}` - API logs
- `GET /api/analytics/rejected/{userId}` - Rejected requests

**Database:** PostgreSQL (api_logs, rejected_requests tables)

### 4. Notification Service (Port 8004)
Event-driven notification system.

**Features:**
- Kafka consumer for rate limit events
- Alert generation
- Logging of abuse notifications

**Events:** Consumes rate-limit-exceeded topic from Kafka

### 5. API Gateway (Port 8000)
Central entry point with JWT authentication and routing.

**Features:**
- Route management
- JWT validation
- CORS handling
- Public/protected endpoint handling

**Routes:**
- `/api/auth/**` → Auth Service
- `/api/rate-limit/**` → Rate Limiter Service
- `/api/analytics/**` → Analytics Service

## Configuration

### Environment Variables

```bash
# Auth Service
JWT_SECRET=scalex-jwt-secret-key-2024-production-deployement
JWT_EXPIRATION=3600000

# Database
SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/scalex_db
SPRING_DATASOURCE_USERNAME=scalex
SPRING_DATASOURCE_PASSWORD=scalex123

# Redis
SPRING_REDIS_HOST=redis
SPRING_REDIS_PORT=6379

# Kafka
SPRING_KAFKA_BOOTSTRAP_SERVERS=kafka:9092
```

### Rate Limit Tiers

**Standard Tier (Default):**
- 100 requests/minute
- 5,000 requests/hour
- 50,000 requests/day

**Premium Tier:**
- 1,000 requests/minute
- 50,000 requests/hour
- 500,000 requests/day

## API Workflows

### 1. User Registration & Login

```
POST /api/auth/signup
{
  "email": "user@example.com",
  "password": "secure123",
  "firstName": "John",
  "lastName": "Doe"
}

Response: { accessToken, refreshToken, userId, expiresIn }
```

### 2. Check Rate Limit

```
POST /api/rate-limit/check
{
  "userId": 1,
  "apiKey": "sk_xxx"
}

Response: { allowed, message }
```

### 3. View Analytics

```
GET /api/analytics/dashboard/1

Response: { totalRequests, rejectedRequests, averageResponseTime, acceptanceRate }
```

## Technology Stack

| Component | Technology |
|-----------|-----------|
| Runtime | Java 17 |
| Framework | Spring Boot 3.2.1 |
| Gateway | Spring Cloud Gateway |
| Security | Spring Security, JWT |
| Database | PostgreSQL 15 |
| Cache | Redis 7 |
| Messaging | Apache Kafka 7.5 |
| Build | Maven 3.8+ |
| Containerization | Docker |
| Orchestration | Docker Compose |

## Deployment

### Docker Deployment

```bash
# Development
docker-compose up -d

# Production (with external configs)
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Kubernetes Ready
Services are containerized and Kubernetes-ready with health checks.

## Monitoring & Observability

Services expose health endpoints:
- `GET /actuator/health` - Health status
- `GET /actuator/metrics` - Performance metrics

## Security

- JWT-based authentication
- API key management
- Rate limiting enforcement
- CORS configuration
- Request validation

## Development

```bash
# Clone repository
git clone <repo-url>

# Navigate to backend
cd scalex-backend

# Build all services
mvn clean install

# Run individual service
cd auth-service
mvn spring-boot:run

# Run all services (Docker)
docker-compose up
```

## API Response Format

All endpoints follow JSON REST standards:

**Success:**
```json
{
  "data": {},
  "status": 200,
  "message": "Success"
}
```

**Error:**
```json
{
  "status": 400,
  "message": "Error description",
  "timestamp": 1234567890
}
```

## Default Credentials

**Development Only:**
- Database: scalex/scalex123
- Redis: no password
- Kafka: no authentication

## Troubleshooting

**Services won't start:**
- Check Docker daemon is running
- Verify ports 5432, 6379, 9092, 8000-8004 are available
- Check Docker logs: `docker-compose logs <service-name>`

**Database connection errors:**
- Verify PostgreSQL container is healthy: `docker ps`
- Check credentials in docker-compose.yml

**Kafka topics not created:**
- Kafka auto-creates topics on first message

## Project Structure

```
scalex-backend/
├── pom.xml (parent)
├── auth-service/
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/main/java/com/scalex/authservice/
│       ├── entity/
│       ├── repository/
│       ├── service/
│       ├── controller/
│       └── security/
├── rate-limiter-service/
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/main/java/com/scalex/ratelimiter/
│       ├── algorithm/
│       ├── entity/
│       ├── service/
│       └── controller/
├── analytics-service/
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/main/java/com/scalex/analytics/
│       ├── entity/
│       ├── event/
│       ├── repository/
│       └── controller/
├── notification-service/
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/main/java/com/scalex/notification/
│       └── service/
├── api-gateway/
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/main/java/com/scalex/gateway/
│       ├── filter/
│       └── exception/
└── docker-compose.yml
```

## License

Proprietary - ScaleX Platform

## Support

For issues or questions, contact the development team.

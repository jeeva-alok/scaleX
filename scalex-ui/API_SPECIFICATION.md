# ScaleX Admin Dashboard - API Specification

This document defines the API endpoints expected by the frontend dashboard.

## Base URL
```
http://localhost:8000/api
```

## Authentication
All endpoints (except `/auth/login` and `/auth/signup`) require JWT token in Authorization header:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## Authentication Endpoints

### POST /auth/login
Login user and get JWT token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Error (401):**
```json
{
  "message": "Invalid credentials"
}
```

---

### POST /auth/signup
Register new user and get JWT token.

**Request:**
```json
{
  "email": "newuser@example.com",
  "password": "password123",
  "name": "Jane Doe"
}
```

**Response (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 2,
    "email": "newuser@example.com",
    "name": "Jane Doe"
  }
}
```

**Error (400):**
```json
{
  "message": "User already exists"
}
```

---

### GET /auth/verify
Verify JWT token validity.

**Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**Response (200):**
```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Error (401):**
```json
{
  "message": "Bearer token is not valid"
}
```

---

## Dashboard Endpoints

### GET /dashboard/stats
Get dashboard statistics.

**Query Parameters:** None

**Response (200):**
```json
{
  "totalRequests": "1,234,567",
  "rejectedRequests": "12,456",
  "activeUsers": "2,341",
  "avgResponseTime": "245ms"
}
```

---

### GET /dashboard/traffic
Get traffic data for chart.

**Query Parameters:**
- `range` (string): "24h", "7d", or "30d" [default: "24h"]

**Response (200):**
```json
{
  "data": [
    {
      "time": "00:00",
      "requests": 400,
      "rejected": 24
    },
    {
      "time": "04:00",
      "requests": 3000,
      "rejected": 1398
    }
    // ... more data points
  ]
}
```

---

### GET /dashboard/top-users
Get top users by request count.

**Query Parameters:**
- `limit` (number): Maximum users to return [default: 10]

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "email": "user1@example.com",
      "requests": 15234,
      "tier": "premium"
    },
    {
      "id": 2,
      "email": "user2@example.com",
      "requests": 12456,
      "tier": "standard"
    }
  ]
}
```

---

### GET /dashboard/rejected
Get recent rejected requests.

**Query Parameters:**
- `limit` (number): Maximum records to return [default: 10]

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "email": "abuser@example.com",
      "reason": "Rate limit exceeded",
      "time": "2024-01-15T14:30:00Z"
    },
    {
      "id": 2,
      "email": "bot@example.com",
      "reason": "Suspicious pattern",
      "time": "2024-01-15T13:20:00Z"
    }
  ]
}
```

---

## API Key Endpoints

### GET /api-keys
Get all API keys for authenticated user.

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Production API",
      "key": "sk_live_abc123def456ghi789jkl",
      "isActive": true,
      "createdAt": "2024-01-15T10:00:00Z"
    },
    {
      "id": 2,
      "name": "Testing API",
      "key": "sk_test_xyz789uvw456rst123opq",
      "isActive": false,
      "createdAt": "2024-01-10T14:30:00Z"
    }
  ]
}
```

---

### POST /api-keys
Generate new API key.

**Request:**
```json
{
  "name": "Mobile App API"
}
```

**Response (201):**
```json
{
  "data": {
    "id": 3,
    "name": "Mobile App API",
    "key": "sk_live_mnop456ijk789lmn123opq",
    "isActive": true,
    "createdAt": "2024-01-15T12:00:00Z"
  }
}
```

---

### PATCH /api-keys/{keyId}/activate
Activate API key.

**Response (200):**
```json
{
  "data": {
    "id": 2,
    "isActive": true
  }
}
```

---

### PATCH /api-keys/{keyId}/deactivate
Deactivate API key.

**Response (200):**
```json
{
  "data": {
    "id": 2,
    "isActive": false
  }
}
```

---

### DELETE /api-keys/{keyId}
Delete API key permanently.

**Response (200):**
```json
{
  "message": "API key deleted successfully"
}
```

---

## Rate Limit Endpoints

### GET /rate-limits
Get current rate limit settings.

**Response (200):**
```json
{
  "data": {
    "free": {
      "requestsPerMinute": 10,
      "requestsPerHour": 100,
      "requestsPerDay": 1000,
      "concurrentConnections": 2
    },
    "standard": {
      "requestsPerMinute": 100,
      "requestsPerHour": 5000,
      "requestsPerDay": 100000,
      "concurrentConnections": 10
    },
    "premium": {
      "requestsPerMinute": 1000,
      "requestsPerHour": 50000,
      "requestsPerDay": 1000000,
      "concurrentConnections": 50
    },
    "enterprise": {
      "requestsPerMinute": 5000,
      "requestsPerHour": 500000,
      "requestsPerDay": 10000000,
      "concurrentConnections": 200
    }
  }
}
```

---

### PATCH /rate-limits/users/{userId}
Update rate limit for specific user.

**Request:**
```json
{
  "limit": 5000
}
```

**Response (200):**
```json
{
  "data": {
    "userId": 5,
    "limit": 5000
  }
}
```

---

### PATCH /rate-limits/premium
Update premium tier limits.

**Request:**
```json
{
  "requestsPerMinute": 1200,
  "requestsPerHour": 60000,
  "requestsPerDay": 1200000,
  "concurrentConnections": 60
}
```

**Response (200):**
```json
{
  "data": {
    "tier": "premium",
    "requestsPerMinute": 1200,
    "requestsPerHour": 60000,
    "requestsPerDay": 1200000,
    "concurrentConnections": 60
  }
}
```

---

### GET /rate-limits/history/{userId}
Get rate limit change history for user.

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "userId": 5,
      "previousLimit": 100,
      "newLimit": 500,
      "changedAt": "2024-01-10T14:00:00Z"
    }
  ]
}
```

---

## Abuse Monitoring Endpoints

### GET /abuse/users
Get users exceeding rate limits.

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "email": "abusive-user@example.com",
      "violationCount": 15,
      "percentageOverLimit": 350,
      "severity": "critical",
      "lastViolation": "2024-01-15T14:30:00Z",
      "isBlocked": false,
      "reason": "Continuous rate limit violations"
    },
    {
      "id": 2,
      "email": "suspicious-bot@example.com",
      "violationCount": 8,
      "percentageOverLimit": 220,
      "severity": "high",
      "lastViolation": "2024-01-15T13:20:00Z",
      "isBlocked": false,
      "reason": "Suspected bot activity"
    }
  ]
}
```

---

### GET /abuse/details/{userId}
Get detailed abuse information for user.

**Response (200):**
```json
{
  "data": {
    "id": 1,
    "email": "abusive-user@example.com",
    "violations": [
      {
        "timestamp": "2024-01-15T14:30:00Z",
        "requestCount": 2500,
        "limit": 1000,
        "percentage": 250
      }
    ],
    "totalViolations": 15,
    "blockHistory": []
  }
}
```

---

### POST /abuse/block/{userId}
Block user from making API requests.

**Request:**
```json
{
  "reason": "Excessive rate limit violations"
}
```

**Response (200):**
```json
{
  "data": {
    "userId": 1,
    "isBlocked": true,
    "blockedAt": "2024-01-15T15:00:00Z",
    "reason": "Excessive rate limit violations"
  }
}
```

---

### PATCH /abuse/unblock/{userId}
Unblock user.

**Response (200):**
```json
{
  "data": {
    "userId": 1,
    "isBlocked": false,
    "unblockedAt": "2024-01-15T16:00:00Z"
  }
}
```

---

## User Management Endpoints

### GET /users
Get all users with pagination.

**Query Parameters:**
- `page` (number): Page number [default: 1]
- `limit` (number): Items per page [default: 20]

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "email": "user1@example.com",
      "name": "John Doe",
      "tier": "premium",
      "requestCount": 15234,
      "isActive": true,
      "createdAt": "2024-01-01T10:00:00Z",
      "lastActive": "2024-01-15T14:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150
  }
}
```

---

### GET /users/{userId}
Get specific user details.

**Response (200):**
```json
{
  "data": {
    "id": 1,
    "email": "user1@example.com",
    "name": "John Doe",
    "tier": "premium",
    "requestCount": 15234,
    "isActive": true,
    "createdAt": "2024-01-01T10:00:00Z",
    "lastActive": "2024-01-15T14:30:00Z",
    "apiKeyCount": 3,
    "totalRequests": 50000,
    "blockedStatus": false
  }
}
```

---

### PATCH /users/{userId}/tier
Update user subscription tier.

**Request:**
```json
{
  "tier": "premium"
}
```

**Response (200):**
```json
{
  "data": {
    "id": 1,
    "tier": "premium",
    "updatedAt": "2024-01-15T15:00:00Z"
  }
}
```

---

## Error Responses

### 401 Unauthorized
```json
{
  "message": "Bearer token is not valid"
}
```

### 403 Forbidden
```json
{
  "message": "You don't have permission to perform this action"
}
```

### 404 Not Found
```json
{
  "message": "Resource not found"
}
```

### 429 Too Many Requests
```json
{
  "message": "Rate limit exceeded"
}
```

### 500 Server Error
```json
{
  "message": "Internal server error"
}
```

---

## Pagination

All list endpoints support pagination:
```
GET /resource?page=2&limit=20
```

Response includes:
```json
{
  "data": [...],
  "pagination": {
    "page": 2,
    "limit": 20,
    "total": 150,
    "pages": 8
  }
}
```

---

## Status Codes

- `200 OK` - Successful GET/PATCH request
- `201 Created` - Successful POST request
- `204 No Content` - Successful DELETE request
- `400 Bad Request` - Invalid request parameters
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `429 Too Many Requests` - API rate limit exceeded
- `500 Internal Server Error` - Server error

---

## Rate Limiting

The API itself is rate-limited:
- 100 requests per minute per client
- Rate limit headers included in responses:
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
  - `X-RateLimit-Reset`

---

## CORS

CORS is enabled with the following headers:
- `Access-Control-Allow-Origin: *`
- `Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS`
- `Access-Control-Allow-Headers: Content-Type, Authorization`

---

## Implementation Notes

1. All timestamps are in ISO 8601 format (UTC)
2. All IDs are integers
3. Tier values: "free", "standard", "premium", "enterprise"
4. Severity values: "low", "medium", "high", "critical"
5. Email addresses are unique
6. API keys are prefixed with "sk_live_" or "sk_test_"

---

**Version**: 1.0.0
**Last Updated**: January 2024

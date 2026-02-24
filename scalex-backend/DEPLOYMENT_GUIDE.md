# ScaleX Backend - Deployment Guide

## Production Deployment

This guide covers deploying ScaleX Backend to production environments.

## Pre-Deployment Checklist

- [ ] Code review completed
- [ ] All tests passing
- [ ] Security scanning completed
- [ ] Database backups configured
- [ ] Monitoring/alerting setup
- [ ] SSL/TLS certificates ready
- [ ] Environment variables configured
- [ ] Docker images built and pushed to registry
- [ ] Kubernetes manifests reviewed

## Environment Configuration

### Production Environment Variables

```bash
# Security
JWT_SECRET=<strong-cryptographic-key>
JWT_EXPIRATION=3600000
JWT_REFRESH_EXPIRATION=604800000

# Database
SPRING_DATASOURCE_URL=jdbc:postgresql://<RDS-ENDPOINT>:5432/scalex_db
SPRING_DATASOURCE_USERNAME=<db-user>
SPRING_DATASOURCE_PASSWORD=<strong-password>
SPRING_JPA_HIBERNATE_DDL_AUTO=validate  # NOT update in production

# Cache
SPRING_REDIS_HOST=<REDIS-ENDPOINT>
SPRING_REDIS_PORT=6379
SPRING_REDIS_PASSWORD=<redis-password>

# Messaging
SPRING_KAFKA_BOOTSTRAP_SERVERS=<KAFKA-BROKERS>

# CORS
CORS_ALLOWED_ORIGINS=https://app.scalex.com,https://admin.scalex.com

# Logging
LOGGING_LEVEL_ROOT=INFO
LOGGING_LEVEL_COM_SCALEX=DEBUG
```

## Docker Deployment

### Build Images

```bash
# Build all services
mvn clean install -DskipTests

# Build individual service images
docker build -t your-registry/scalex-auth-service:1.0.0 ./auth-service
docker build -t your-registry/scalex-rate-limiter:1.0.0 ./rate-limiter-service
docker build -t your-registry/scalex-analytics:1.0.0 ./analytics-service
docker build -t your-registry/scalex-notification:1.0.0 ./notification-service
docker build -t your-registry/scalex-api-gateway:1.0.0 ./api-gateway

# Push to registry
docker push your-registry/scalex-auth-service:1.0.0
docker push your-registry/scalex-rate-limiter:1.0.0
# ... push all images
```

### Docker Compose Production

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_prod:/var/lib/postgresql/data
      - ./init-db.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - scalex-network
    restart: unless-stopped
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U scalex"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_prod:/data
    networks:
      - scalex-network
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "redis-cli", "--raw", "incr", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  kafka:
    image: confluentinc/cp-kafka:7.5.0
    environment:
      KAFKA_REPLICA_LAG_TIME_MAX_MS: 10000
      KAFKA_DEFAULT_REPLICATION_FACTOR: 3
      LOG_RETENTION_HOURS: 168
    volumes:
      - kafka_prod:/var/lib/kafka/data
    networks:
      - scalex-network
    restart: unless-stopped
    depends_on:
      zookeeper:
        condition: service_healthy

  api-gateway:
    image: your-registry/scalex-api-gateway:1.0.0
    restart: unless-stopped
    ports:
      - "8000:8000"
    environment:
      JWT_SECRET: ${JWT_SECRET}
      SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092
    depends_on:
      - auth-service
      - rate-limiter-service
      - analytics-service
    networks:
      - scalex-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/actuator/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  auth-service:
    image: your-registry/scalex-auth-service:1.0.0
    restart: unless-stopped
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/scalex_db
      SPRING_DATASOURCE_USERNAME: scalex
      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD}
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - scalex-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8001/actuator/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  rate-limiter-service:
    image: your-registry/scalex-rate-limiter:1.0.0
    restart: unless-stopped
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/scalex_db
      SPRING_DATASOURCE_USERNAME: scalex
      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD}
      SPRING_REDIS_HOST: redis
      SPRING_REDIS_PASSWORD: ${REDIS_PASSWORD}
      SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
      kafka:
        condition: service_healthy
    networks:
      - scalex-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8002/actuator/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  analytics-service:
    image: your-registry/scalex-analytics:1.0.0
    restart: unless-stopped
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/scalex_db
      SPRING_DATASOURCE_USERNAME: scalex
      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD}
      SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092
    depends_on:
      postgres:
        condition: service_healthy
      kafka:
        condition: service_healthy
    networks:
      - scalex-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8003/actuator/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  notification-service:
    image: your-registry/scalex-notification:1.0.0
    restart: unless-stopped
    environment:
      SPRING_KAFKA_BOOTSTRAP_SERVERS: kafka:9092
    depends_on:
      kafka:
        condition: service_healthy
    networks:
      - scalex-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8004/actuator/health"]
      interval: 30s
      timeout: 10s
      retries: 3

networks:
  scalex-network:
    driver: bridge

volumes:
  postgres_prod:
    driver: local
  redis_prod:
    driver: local
  kafka_prod:
    driver: local
```

## Kubernetes Deployment

### Create Namespace

```bash
kubectl create namespace scalex
```

### Secrets

```bash
# Create secrets
kubectl create secret generic scalex-secrets \
  --from-literal=jwt-secret=<SECRET> \
  --from-literal=db-password=<PASSWORD> \
  --from-literal=redis-password=<PASSWORD> \
  -n scalex

kubectl create secret docker-registry regcred \
  --docker-server=your-registry \
  --docker-username=<USERNAME> \
  --docker-password=<PASSWORD> \
  -n scalex
```

### Deployment Example (auth-service)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-service
  namespace: scalex
spec:
  replicas: 3
  selector:
    matchLabels:
      app: auth-service
  template:
    metadata:
      labels:
        app: auth-service
    spec:
      imagePullSecrets:
        - name: regcred
      containers:
      - name: auth-service
        image: your-registry/scalex-auth-service:1.0.0
        ports:
        - containerPort: 8001
        env:
        - name: SPRING_DATASOURCE_URL
          value: "jdbc:postgresql://postgres-service:5432/scalex_db"
        - name: SPRING_DATASOURCE_USERNAME
          value: "scalex"
        - name: SPRING_DATASOURCE_PASSWORD
          valueFrom:
            secretKeyRef:
              name: scalex-secrets
              key: db-password
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: scalex-secrets
              key: jwt-secret
        livenessProbe:
          httpGet:
            path: /actuator/health
            port: 8001
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /actuator/health/readiness
            port: 8001
          initialDelaySeconds: 20
          periodSeconds: 5
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"

---
apiVersion: v1
kind: Service
metadata:
  name: auth-service
  namespace: scalex
spec:
  selector:
    app: auth-service
  ports:
    - port: 8001
      targetPort: 8001
  type: ClusterIP
```

### Database Migration

```bash
# Initialize database
kubectl run db-init \
  --image=postgres:15-alpine \
  --rm -it \
  --env="PGPASSWORD=<PASSWORD>" \
  -n scalex \
  -- psql -h postgres-service -U scalex -d scalex_db -f /init-db.sql
```

## Monitoring & Logging

### Prometheus Metrics

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
  namespace: scalex
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
    scrape_configs:
    - job_name: 'scalex'
      kubernetes_sd_configs:
      - role: pod
        namespaces:
          names:
          - scalex
```

### ELK Stack Integration

```bash
# Logstash configuration
input {
  tcp {
    port => 5000
    codec => json
  }
}

filter {
  if [service] == "auth-service" {
    mutate { add_field => { "[@metadata][index]" => "auth-service-%{+YYYY.MM.dd}" } }
  }
}

output {
  elasticsearch {
    hosts => ["elasticsearch:9200"]
    index => "%{[@metadata][index]}"
  }
}
```

## Backup & Recovery

### Database Backup

```bash
# Monthly backup
0 2 1 * * /usr/local/bin/backup-postgres.sh

# Backup script
#!/bin/bash
PG_DUMP=/usr/bin/pg_dump
BACKUP_DIR=/backups
DATE=$(date +\%Y\%m\%d)

$PG_DUMP -h postgres-host -U scalex scalex_db | \
  gzip > $BACKUP_DIR/scalex_db_$DATE.sql.gz

# Retention: Keep 30 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +30 -delete
```

### Redis Snapshots

```bash
# Enable RDB persistence
redis-server --save 900 1 --appendonly yes

# Or configure in docker-compose
redis:
  command: redis-server --save 900 1 --appendonly yes
```

## SSL/TLS Setup

### Nginx Reverse Proxy

```nginx
upstream api_gateway {
  server api-gateway:8000;
}

server {
  listen 443 ssl http2;
  server_name api.scalex.com;

  ssl_certificate /etc/ssl/certs/scalex.crt;
  ssl_certificate_key /etc/ssl/private/scalex.key;
  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers HIGH:!aNULL:!MD5;

  location / {
    proxy_pass http://api_gateway;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}

server {
  listen 80;
  server_name api.scalex.com;
  return 301 https://$server_name$request_uri;
}
```

## Performance Tuning

### Database Connection Pool

```properties
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.connection-timeout=30000
spring.datasource.hikari.idle-timeout=600000
spring.datasource.hikari.max-lifetime=1800000
```

### JVM Tuning

```bash
JAVA_OPTS="-Xmx2g -Xms1g -XX:+UseG1GC -XX:MaxGCPauseMillis=200"
```

### Redis Optimization

```
maxmemory 2gb
maxmemory-policy allkeys-lru
timeout 300
```

## Health Checks & Alarms

### Sample Prometheus Alert Rules

```yaml
groups:
- name: scalex_alerts
  rules:
  - alert: ServiceDown
    expr: up{job="scalex"} == 0
    for: 5m
    annotations:
      summary: "{{ $labels.instance }} is down"

  - alert: HighErrorRate
    expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
    for: 5m
    annotations:
      summary: "High error rate on {{ $labels.service }}"

  - alert: HighMemoryUsage
    expr: container_memory_usage_bytes / container_spec_memory_limit_bytes > 0.8
    for: 5m
    annotations:
      summary: "High memory usage on {{ $labels.pod }}"

  - alert: DatabaseConnPoolExhausted
    expr: db_hikaricp_connections_active / db_hikaricp_connections_max > 0.9
    for: 5m
    annotations:
      summary: "Database connection pool nearly exhausted"
```

## Maintenance

### Rolling Updates

```bash
# Update service image
kubectl set image deployment/auth-service \
  auth-service=your-registry/scalex-auth-service:2.0.0 \
  -n scalex

# Monitor rollout
kubectl rollout status deployment/auth-service -n scalex
```

### Database Maintenance

```sql
-- Vacuum and analyze (weekly)
VACUUM ANALYZE;

-- Check index usage
SELECT * FROM pg_stat_user_indexes WHERE idx_scan = 0;

-- Monitor slow queries
ALTER SYSTEM SET log_min_duration_statement = 1000;
```

## Disaster Recovery

### RTO: 4 hours
### RPO: 1 hour

### Failover Procedure

1. Detect service failure via health checks
2. Trigger automated backup restore
3. Failover DNS to standby environment
4. Verify all services operational
5. Incident post-mortem

## Security Hardening

### Network Policies

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: scalex-network-policy
spec:
  podSelector:
    matchLabels:
      app: scalex
  policyTypes:
  - Ingress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: scalex
```

### Pod Security Policy

```yaml
apiVersion: policy/v1beta1
kind: PodSecurityPolicy
metadata:
  name: scalex-restricted
spec:
  privileged: false
  allowPrivilegeEscalation: false
  requiredDropCapabilities:
    - ALL
  runAsUser:
    rule: 'MustRunAsNonRoot'
```

## Decommissioning

```bash
# Backup all data
kubectl exec postgres-pod -- pg_dump scalex_db | gzip > final-backup.sql.gz

# Delete namespace (removes all resources)
kubectl delete namespace scalex

# Clean up volumes
kubectl delete pvc -n scalex --all
```

## Support & Escalation

- **Level 1**: Automated health checks and alerts
- **Level 2**: On-call DevOps engineer
- **Level 3**: Architecture team
- **Level 4**: Vendors (AWS, etc.)

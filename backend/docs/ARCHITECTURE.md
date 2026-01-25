# Habit Battle Arena + DSA Arena Backend

## Architecture Overview

### System Components

```mermaid
graph TB
    Client[Frontend Client]
    NGINX[NGINX Reverse Proxy]
    Backend[Backend API]
    Worker[Code Execution Worker]
    MongoDB[(MongoDB)]
    Redis[(Redis)]
    Prometheus[Prometheus]
    Grafana[Grafana]

    Client -->|HTTP/WS| NGINX
    NGINX -->|Proxy| Backend
    Backend -->|Queue Jobs| Redis
    Worker -->|Process Jobs| Redis
    Backend -->|Data| MongoDB
    Worker -->|Data| MongoDB
    Backend -->|Metrics| Prometheus
    Prometheus -->|Visualize| Grafana
```

### Technology Stack

- **Runtime**: Node.js 18+
- **Framework**: Express 5
- **Database**: MongoDB 6.0+ (with replica sets for transactions)
- **Cache/Queue**: Redis 7+
- **Job Queue**: Bull
- **Monitoring**: Prometheus + Grafana
- **Testing**: Jest + Supertest
- **Code Execution**: JDoodle API

### Security Architecture

1. **Authentication**: JWT + Refresh Tokens with device fingerprinting
2. **Authorization**: Role-based access control
3. **Input Validation**: Joi schemas + XSS sanitization (DOMPurify)
4. **CSRF Protection**: Double-submit cookie pattern
5. **Rate Limiting**: Express-rate-limit + Redis
6. **Secrets Management**: AWS Secrets Manager (optional)
7. **Session Security**: IP validation + device fingerprinting

### Data Flow

#### Code Execution Flow

```
User submits code → Validation → Plagiarism check → Queue job →
Worker processes → JDoodle API → Results → Update DB → Award XP
```

#### Battle Check-in Flow

```
User check-in → Transaction start → Update participant →
Update user XP → Sync streak → Transaction commit → Cache invalidation
```

### Horizontal Scaling

- **Cron Jobs**: Redlock distributed locking
- **WebSocket**: Redis adapter for Socket.IO
- **Sessions**: Stateless JWT (no server-side sessions)
- **Cache**: Shared Redis instance

### Database Schema

See `models/` directory for complete schemas. Key collections:

- Users
- Battles
- Participants
- Problems
- Submissions
- DSABattleMatches
- CheatReports

### API Endpoints

See `/docs` endpoint (Swagger UI) for complete API documentation.

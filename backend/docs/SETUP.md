# Setup Guide

## Local Development

### Prerequisites

- Node.js 18+
- MongoDB 6.0+
- Redis 7+
- npm or yarn

### Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd backend
```

2. **Install dependencies**

```bash
npm install
```

3. **Configure environment**

```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start MongoDB and Redis**

```bash
# Using Docker
docker-compose up mongodb redis -d

# Or install locally
```

5. **Run database migrations** (if any)

```bash
npm run migrate
```

6. **Start development server**

```bash
npm run dev
```

7. **Start worker process** (in separate terminal)

```bash
npm run worker
```

### Running Tests

```bash
# All tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage
```

## Production Deployment

### Using Docker Compose

1. **Configure secrets**

```bash
# Set environment variables in .env
# Or use AWS Secrets Manager
export USE_AWS_SECRETS=true
```

2. **Build and start all services**

```bash
docker-compose up -d
```

3. **Initialize MongoDB replica set**

```bash
docker exec -it habit-arena-mongo mongosh
> rs.initiate()
```

4. **Access services**

- Backend API: http://localhost:5000
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001

### Environment Variables

See `.env.example` for all required variables.

**Critical Production Variables:**

- `JWT_SECRET`: Strong random string
- `REFRESH_SECRET`: Different strong random string
- `MONGO_URI`: Production MongoDB connection string
- `REDIS_HOST`: Production Redis host
- `USE_AWS_SECRETS`: Set to `true` for AWS Secrets Manager

### AWS Secrets Manager Setup

1. Create secrets in AWS Secrets Manager:

```json
{
  "JWT_SECRET": "your-secret",
  "REFRESH_SECRET": "your-secret",
  "MONGO_URI": "mongodb://...",
  "JDOODLE_CLIENT_ID": "...",
  "JDOODLE_CLIENT_SECRET": "..."
}
```

2. Grant IAM permissions to your EC2/ECS instance

3. Set environment variable:

```bash
USE_AWS_SECRETS=true
AWS_REGION=us-east-1
```

### Monitoring

Access Grafana at http://localhost:3001 (default password: admin)

Import the dashboard from `monitoring/grafana-dashboard.json`

### Health Checks

- Backend: `GET /health`
- Metrics: `GET /metrics` (Prometheus format)

## Troubleshooting

### MongoDB Connection Issues

- Ensure MongoDB is running
- Check replica set initialization
- Verify connection string in .env

### Redis Connection Issues

- Ensure Redis is running
- Check REDIS_HOST and REDIS_PORT
- Verify firewall rules

### Code Execution Failures

- Check JDoodle API credentials
- Verify JDoodle API quota
- Check worker process logs

### Horizontal Scaling Issues

- Ensure Redis is accessible from all instances
- Verify Redlock is working (check logs)
- Check Socket.IO Redis adapter initialization

# Enterprise Production Deployment Artifacts

This folder contains the final state of the art production configurations.

## A. NGINX PRODUCTION CONFIG

Location: `nginx/nginx.production.conf`

- Hardened SSL (TLS 1.2, 1.3)
- HTTP/2 enabled
- Optimized gzip compression
- Full WebSocket proxying
- Load balancing for multiple backend instances

## B. DOCKER PRODUCTION COMPOSE

Location: `docker-compose.production.yml`

- Isolated services for API, Worker, Mongo, Redis, Monitoring.
- Automatic resource limits.
- Healthcheck integration.
- Volume-based persistence.

## C. ENVIRONMENT FILES

Templates provided in `docker/envs/`.

## D. SECURITY & POST-DEPLOYMENT

Checklist for ops teams.

## E. LOAD TESTING

Blueprints for k6 stress testing.

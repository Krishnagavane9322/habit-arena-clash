# API Reference

## Base URL

- Development: `http://localhost:5000`
- Production: `https://api.habitarena.com`

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Get CSRF Token

```http
GET /csrf-token
```

Returns a CSRF token for state-changing requests.

## Authentication Endpoints

### Register

```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

### Get Current User

```http
GET /auth/me
Authorization: Bearer <token>
```

### Refresh Token

```http
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "<refresh-token>"
}
```

## Profile Endpoints

### Get User Profile

```http
GET /profile/:userId
```

### Update Profile

```http
PUT /profile/update
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "bio": "My bio"
}
```

### Upload Avatar

```http
POST /profile/avatar
Authorization: Bearer <token>
Content-Type: multipart/form-data

avatar: <file>
```

### Get Progression

```http
GET /profile/progression
Authorization: Bearer <token>
```

## Battle Endpoints

### Create Battle

```http
POST /battles/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Morning Workout",
  "category": "fitness",
  "startDate": "2026-01-26T06:00:00Z",
  "endDate": "2026-02-02T06:00:00Z",
  "registrationDeadline": "2026-01-25T23:59:59Z"
}
```

### Join Battle

```http
POST /battles/:battleId/join
Authorization: Bearer <token>
```

### Check-in

```http
POST /battles/:battleId/checkin
Authorization: Bearer <token>
Content-Type: application/json

{
  "note": "Completed my workout!",
  "image": "https://..."
}
```

## DSA Battle Endpoints

### Create DSA Battle

```http
POST /dsa-battles/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Speed Coding Challenge",
  "mode": "1v1",
  "problemId": "problem-id",
  "startTime": "2026-01-26T10:00:00Z",
  "endTime": "2026-01-26T11:00:00Z"
}
```

### Submit Solution in Battle

```http
POST /dsa-battles/:battleId/submit
Authorization: Bearer <token>
Content-Type: application/json

{
  "code": "function solution(input) { ... }",
  "language": "javascript"
}
```

## Power-up Endpoints

### Get Available Power-ups

```http
GET /powerups
Authorization: Bearer <token>
```

### Purchase Power-up

```http
POST /powerups/:powerupId/purchase
Authorization: Bearer <token>
```

### Use Power-up

```http
POST /powerups/use
Authorization: Bearer <token>
Content-Type: application/json

{
  "type": "Double XP",
  "battleId": "battle-id"
}
```

## Leaderboard Endpoints

### Get Global Leaderboard

```http
GET /leaderboard?timeframe=all-time
```

Timeframes: `all-time`, `weekly`, `monthly`

### Get DSA Leaderboard

```http
GET /leaderboard/dsa
```

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "stack": "..." // Only in development
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

- Global API: 100 requests per 15 minutes
- Auth endpoints: 5 requests per 15 minutes
- Code submissions: 10 per minute

## For complete interactive documentation, visit `/docs` (Swagger UI)

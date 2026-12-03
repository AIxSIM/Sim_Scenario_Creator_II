<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-06-29 | Updated: 2026-06-29 -->

# middleware

## Purpose
Nuxt.js 서버 미들웨어. 인증, 로깅, 요청 처리.

## STRUCTURE
```
server/middleware/
├── auth.ts                    # Authentication middleware
├── log.ts                     # Request logging middleware
└── user.ts                    # User-specific middleware
```

## AUTH MIDDLEWARE
### File: server/middleware/auth.ts

The authentication middleware validates JWT tokens for protected routes.

#### Functionality
- Checks for valid JWT token in Authorization header
- Validates token signature and expiration
- Extracts user information from token
- Sets user object in request context
- Rejects requests with invalid or missing tokens

#### Usage
```typescript
// Apply to protected routes
defineEventHandler(async (event) => {
  // Authentication middleware will run automatically
  // User data will be available in event.context.user
});
```

#### Token Format
- Header: `Authorization: Bearer <jwt-token>`
- Token contains user ID, role, and expiration timestamp
- Uses HS256 algorithm for signing

## LOG MIDDLEWARE
### File: server/middleware/log.ts

The logging middleware records all incoming requests for debugging and monitoring.

#### Functionality
- Logs request method, URL, and timestamp
- Records user ID (if authenticated)
- Logs response status code
- Records request duration
- Can be configured for different log levels

#### Usage
```typescript
// Applied globally in nuxt.config.ts
middleware: {
  log: true
}
```

## USER MIDDLEWARE
### File: server/middleware/user.ts

User-specific middleware that handles user-related operations.

#### Functionality
- Loads user data from database
- Sets user context for request
- Handles user-specific permissions
- Manages session data

<!-- MANUAL: -->
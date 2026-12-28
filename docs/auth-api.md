# Authentication API

Base URL:

```text
Local:      http://localhost:3000/api
Production: https://expensetrackernodeapi-c0f6aqbqf6fncpb7.eastasia-01.azurewebsites.net/api
```

## Authentication overview

Authentication uses email OTP verification followed by JWT access and refresh tokens.

1. Submit an email to request an OTP.
2. Submit the email and OTP to verify the user.
3. Store the returned access and refresh tokens securely.
4. Send the access token on protected API requests.
5. When the access token expires, exchange the refresh token for a new token pair.
6. If the refresh token is expired or invalid, repeat the OTP login flow.

## Token validity

| Token | Configuration key | Current validity | Usage |
|---|---|---:|---|
| Access token | `ACCESS_TOKEN_EXPIRY` | `5m` | Authorizes protected API requests |
| Refresh token | `REFRESH_TOKEN_EXPIRY` | `1d` | Creates a new access/refresh token pair |
| OTP | Application logic | `5 minutes` | Verifies the user's email |
| OTP resend cooldown | Application logic | `60 seconds` | Prevents repeated OTP requests |

Access tokens contain `userId` and `email`. Refresh tokens contain `userId`.

## Common authorization header

Protected endpoints require the access token returned by `/verify-otp` or `/refresh-token`:

```http
Authorization: Bearer <accessToken>
Content-Type: application/json
```

Invalid or missing access tokens return:

```json
{
  "message": "Unauthorized"
}
```

or:

```json
{
  "message": "Invalid token"
}
```

## Endpoints

### 1. Send OTP

```http
POST /send-otp
```

Request:

```json
{
  "email": "user@example.com"
}
```

Success response (`201`):

```json
{
  "message": "User created successfully and OTP sent successfully",
  "email": "user@example.com",
  "otpExpiry": "2026-12-02T12:05:00.000Z"
}
```

If the user already exists, the message is:

```text
User already exists and OTP sent successfully
```

Errors:

| Status | Meaning |
|---:|---|
| `400` | Email is missing |
| `429` | A previous OTP was sent less than 60 seconds ago |
| `500` | Database or email-service failure |

### 2. Verify OTP

```http
POST /verify-otp
```

Request:

```json
{
  "email": "user@example.com",
  "otp": 123456
}
```

Success response (`200`):

```json
{
  "accessToken": "<accessToken>",
  "refreshToken": "<refreshToken>",
  "message": "OTP verified successfully",
  "user": {
    "id": "<userId>",
    "email": "user@example.com",
    "name": "",
    "mobile": "",
    "city": "",
    "pincode": "",
    "isProfileCompleted": false
  }
}
```

Errors:

| Status | Meaning |
|---:|---|
| `400` | Email or OTP is missing |
| `400` | OTP is invalid |
| `400` | OTP has expired |
| `404` | Email does not exist |

### 3. Refresh tokens

```http
POST /refresh-token
```

Request:

```json
{
  "refreshToken": "<refreshToken>"
}
```

Success response (`200`):

```json
{
  "accessToken": "<newAccessToken>",
  "refreshToken": "<newRefreshToken>"
}
```

The refresh token is rotated. Replace both stored tokens with the returned values.

Errors:

| Status | Meaning |
|---:|---|
| `400` | Refresh token is missing |
| `401` | Refresh token is invalid or expired |
| `404` | User no longer exists |
| `500` | Unexpected server error |

### 4. Update profile

```http
PUT /update-profile
```

Authentication: required.

Request:

```json
{
  "name": "Rahul",
  "mobile": "9876543210",
  "city": "Pune",
  "pincode": "411001"
}
```

Success response (`200`):

```json
{
  "message": "Profile updated successfully",
  "data": {
    "_id": "<userId>",
    "email": "user@example.com",
    "mobile": "9876543210",
    "city": "Pune",
    "pincode": "411001"
  }
}
```

Errors:

| Status | Meaning |
|---:|---|
| `401` | Missing or invalid access token |
| `404` | User not found |
| `500` | Profile update failure |

## API sequence

```text
Client                         API                         Database / Email
  |                             |                               |
  |-- POST /send-otp ---------->|                               |
  |                             |-- create/find user ---------->|
  |                             |-- send OTP ------------------->| Email service
  |<-- 201 otpExpiry -----------|                               |
  |                             |                               |
  |-- POST /verify-otp -------->|                               |
  |                             |-- validate OTP ---------------->|
  |                             |-- save refresh token ---------->|
  |<-- access + refresh tokens -|                               |
  |                             |                               |
  |-- protected API + Bearer -->|                               |
  |<-- protected response ------|                               |
  |                             |                               |
  |-- POST /refresh-token ----->|                               |
  |                             |-- validate stored refresh ----->|
  |                             |-- rotate token pair ------------>|
  |<-- new access + refresh ----|                               |
```

## Client handling rules

- Do not send the OTP in the API response or log it on the client.
- Store tokens in a secure mechanism appropriate to the client platform.
- Use the access token for protected calls, not the refresh token.
- On `401` caused by access-token expiry, call `/refresh-token` once and retry the original request.
- If refresh fails, clear stored tokens and restart the OTP flow.
- Replace the stored refresh token after every successful refresh because token rotation is enabled.

## Related implementation files

- Routes: [`routes/helloRoutes.js`](../routes/helloRoutes.js)
- Authentication controller: [`controllers/helloController.js`](../controllers/helloController.js)
- Profile controller: [`controllers/profile.controller.js`](../controllers/profile.controller.js)
- Authentication middleware: [`middleware/authMiddleware.js`](../middleware/authMiddleware.js)
- JWT service: [`utils/jwt.service.js`](../utils/jwt.service.js)
- User model: [`models/User.js`](../models/User.js)


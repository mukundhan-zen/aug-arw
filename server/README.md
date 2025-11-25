# ARW API Backend Server

A Node.js/Express proxy server for the Annuity Rate Watch (ARW) API application.

## Features

- **Secure Authentication**: JWT-based authentication with static credentials
- **API Proxy**: Proxies requests to ARW API with proper error handling
- **Rate Limiting**: Prevents API abuse with configurable limits
- **CORS Support**: Configured for frontend integration
- **Comprehensive Logging**: Request/response logging with Morgan
- **Error Handling**: Centralized error handling with detailed responses
- **Health Checks**: API connectivity monitoring

## Quick Start

1. **Install Dependencies**
   ```bash
   cd server
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Required Environment Variables**
   ```env
   ARW_BEARER_TOKEN=your_actual_bearer_token_here
   AUTH_USERNAME=your_username
   AUTH_PASSWORD=your_password
   JWT_SECRET=your_jwt_secret_key
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

5. **Start Production Server**
   ```bash
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with static credentials
- `POST /api/auth/logout` - Logout (client-side token removal)
- `GET /api/auth/verify` - Verify token validity
- `GET /api/auth/profile` - Get user profile

### ARW API Proxy (Requires Authentication)
- `GET /api/arw/health` - ARW API health check
- `GET /api/arw/carriers` - Get carrier list
- `GET /api/arw/myga-rates` - Get MYGA rates (with pagination)
- `POST /api/arw/annuities/search` - Search annuities
- `POST /api/arw/annuities/details` - Get annuity details
- `GET /api/arw/annuities/details/carrier/:carrierCode` - Get carrier-specific details
- `GET /api/arw/summary` - Get summary statistics

### System
- `GET /health` - Server health check

## Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | 5000 | No |
| `NODE_ENV` | Environment | development | No |
| `ARW_API_BASE_URL` | ARW API base URL | https://api.annuityratewatch.com/rest | No |
| `ARW_BEARER_TOKEN` | ARW API bearer token | - | **Yes** |
| `AUTH_USERNAME` | Login username | admin | No |
| `AUTH_PASSWORD` | Login password | password123 | No |
| `JWT_SECRET` | JWT signing secret | - | **Yes** |
| `JWT_EXPIRES_IN` | JWT expiration | 24h | No |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:3000 | No |

### Security Features

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **JWT Authentication**: Stateless token-based auth
- **Input Validation**: Request parameter validation

## API Usage Examples

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "password123"}'
```

### Get Carriers (with token)
```bash
curl -X GET http://localhost:5000/api/arw/carriers \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Search Annuities
```bash
curl -X POST http://localhost:5000/api/arw/annuities/search \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "age": 55,
    "state": "CA",
    "type": "Fixed",
    "amount": 125000,
    "qualified": false,
    "limit": 20
  }'
```

## Error Handling

The server returns standardized error responses:

```json
{
  "success": false,
  "error": "Error message",
  "statusCode": 400,
  "timestamp": "2023-11-20T10:30:00.000Z",
  "path": "/api/arw/carriers",
  "method": "GET"
}
```

## Development

### Scripts
- `npm run dev` - Start with nodemon (auto-restart)
- `npm start` - Start production server
- `npm test` - Run tests (not implemented yet)

### Project Structure
```
server/
├── config/
│   └── config.js          # Configuration management
├── middleware/
│   ├── auth.js            # Authentication middleware
│   └── errorHandler.js    # Error handling middleware
├── routes/
│   ├── auth.js            # Authentication routes
│   └── api.js             # ARW API proxy routes
├── services/
│   └── arwApiService.js   # ARW API service client
├── .env.example           # Environment template
├── package.json           # Dependencies and scripts
├── server.js              # Main server file
└── README.md              # This file
```

## Logging

The server logs:
- HTTP requests (Morgan)
- ARW API calls (request/response)
- Errors with stack traces (development)
- Authentication events

## Production Deployment

1. Set `NODE_ENV=production`
2. Use strong JWT secret
3. Configure proper CORS origins
4. Set up process manager (PM2)
5. Enable HTTPS
6. Configure reverse proxy (nginx)

## Troubleshooting

### Common Issues

1. **"ARW_BEARER_TOKEN is required"**
   - Set the ARW_BEARER_TOKEN in your .env file

2. **"ARW API is not responding"**
   - Check ARW API status
   - Verify bearer token is valid
   - Check network connectivity

3. **"Invalid token"**
   - Token expired, login again
   - Check JWT_SECRET configuration

4. **CORS errors**
   - Verify FRONTEND_URL matches your frontend
   - Check CORS configuration in server.js
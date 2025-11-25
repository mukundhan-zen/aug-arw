# ARW API Data Explorer

A comprehensive full-stack application for exploring Annuity Rate Watch (ARW) API data with a React/TypeScript frontend and Node.js/Express backend proxy server.

## 🚀 Features

### Frontend (React/TypeScript)
- **Authentication**: Secure login with static credentials and JWT tokens
- **Dashboard**: Overview with summary statistics and quick navigation
- **Carrier List**: Browse all available insurance carriers
- **MYGA Rates**: Paginated view of Multi-Year Guaranteed Annuity rates
- **Annuity Search**: Advanced search with multiple criteria
- **Annuity Details**: Comprehensive product information with drill-down capabilities
- **PDF Export**: Generate formatted PDF reports for all data views
- **Responsive Design**: Mobile-friendly interface with Tailwind CSS

### Backend (Node.js/Express)
- **API Proxy**: Secure proxy to ARW API with proper error handling
- **Authentication**: JWT-based authentication with static credentials
- **Rate Limiting**: Protection against API abuse
- **CORS Support**: Configured for frontend integration
- **Comprehensive Logging**: Request/response logging and monitoring
- **Health Checks**: API connectivity monitoring

### Key Capabilities
- **Nested Data Drill-down**: Interactive exploration of complex JSON structures
- **State Management**: React Context for authentication and global state
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Loading States**: Proper loading indicators throughout the application
- **Professional Styling**: Clean, modern UI with Tailwind CSS

## 📋 Prerequisites

- Node.js 18+ and npm
- ARW API Bearer Token (required for backend)
- Modern web browser

## 🛠️ Installation & Setup

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd arw-api-explorer

# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### 2. Environment Configuration

#### Frontend Configuration
```bash
# Copy and configure frontend environment
cp .env.example .env

# Edit .env with your settings
VITE_API_BASE_URL=http://localhost:5000
```

#### Backend Configuration
```bash
# Copy and configure backend environment
cp server/.env.example server/.env

# Edit server/.env with your ARW API credentials
ARW_BEARER_TOKEN=your_actual_bearer_token_here
AUTH_USERNAME=admin
AUTH_PASSWORD=password123
JWT_SECRET=your_secure_jwt_secret_here
```

### 3. Start the Application

#### Option 1: Start Both Services Separately
```bash
# Terminal 1 - Start backend server
cd server
npm run dev

# Terminal 2 - Start frontend development server
npm run dev
```

#### Option 2: Use the Convenience Script
```bash
# Start backend from frontend (requires backend to be set up)
npm run server
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health

## 🔐 Authentication

### Default Login Credentials
- **Username**: `admin`
- **Password**: `password123`

These can be changed in the backend `.env` file:
```env
AUTH_USERNAME=your_username
AUTH_PASSWORD=your_password
```

## 📊 API Endpoints

### Frontend Routes
- `/login` - Authentication page
- `/dashboard` - Main dashboard with overview
- `/carriers` - Insurance carrier list
- `/myga-rates` - MYGA rates with pagination
- `/annuity-search` - Advanced product search
- `/annuity-details` - Detailed product information
- `/annuity-details/:carrierCode` - Carrier-specific products

### Backend API Routes

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/verify` - Token verification
- `GET /api/auth/profile` - User profile

#### ARW API Proxy (Requires Authentication)
- `GET /api/arw/health` - ARW API health check
- `GET /api/arw/carriers` - Get carrier list
- `GET /api/arw/myga-rates` - Get MYGA rates
- `POST /api/arw/annuities/search` - Search annuities
- `POST /api/arw/annuities/details` - Get annuity details
- `GET /api/arw/annuities/details/carrier/:code` - Carrier-specific details
- `GET /api/arw/summary` - Summary statistics

## 🎯 Usage Guide

### 1. Login
- Navigate to the application
- Use the default credentials or your configured credentials
- The system will redirect to the dashboard upon successful login

### 2. Explore Data
- **Dashboard**: View summary statistics and quick navigation
- **Carriers**: Browse all available insurance carriers
- **MYGA Rates**: Explore rates with pagination and filtering
- **Search**: Use advanced criteria to find specific products
- **Details**: Drill down into comprehensive product information

### 3. Data Export
- Click "Export PDF" buttons on any data view
- Generated PDFs include formatted tables and summary information

### 4. Drill-down Navigation
- In Annuity Details, click on expandable sections
- Explore nested data like surrender schedules and account options
- Use the product sidebar to switch between different annuities

## 🏗️ Architecture

### Frontend Architecture
```
src/
├── components/          # Reusable UI components
│   ├── Header.tsx      # Application header
│   ├── Sidebar.tsx     # Navigation sidebar
│   ├── Layout.tsx      # Main layout wrapper
│   ├── LoadingSpinner.tsx
│   └── ProtectedRoute.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication state
├── pages/              # Page components
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   ├── CarrierListPage.tsx
│   ├── MYGARatesPage.tsx
│   ├── AnnuitySearchPage.tsx
│   └── AnnuityDetailsPage.tsx
├── services/           # API services
│   └── apiService.ts   # Backend communication
├── types/              # TypeScript definitions
│   └── api.ts          # API response types
└── App.tsx             # Main application component
```

### Backend Architecture
```
server/
├── config/             # Configuration management
│   └── config.js       # Environment configuration
├── middleware/         # Express middleware
│   ├── auth.js         # JWT authentication
│   └── errorHandler.js # Error handling
├── routes/             # API routes
│   ├── auth.js         # Authentication routes
│   └── api.js          # ARW API proxy routes
├── services/           # Business logic
│   └── arwApiService.js # ARW API client
└── server.js           # Main server file
```

## 🔧 Configuration Options

### Backend Configuration
| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | 5000 | No |
| `ARW_API_BASE_URL` | ARW API base URL | https://api.annuityratewatch.com/rest | No |
| `ARW_BEARER_TOKEN` | ARW API token | - | **Yes** |
| `AUTH_USERNAME` | Login username | admin | No |
| `AUTH_PASSWORD` | Login password | password123 | No |
| `JWT_SECRET` | JWT signing secret | - | **Yes** |

### Frontend Configuration
| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API URL | http://localhost:5000 |

## 🚨 Troubleshooting

### Common Issues

1. **"ARW_BEARER_TOKEN is required"**
   - Ensure you have set the ARW_BEARER_TOKEN in `server/.env`
   - Verify the token is valid and not expired

2. **"Cannot connect to backend"**
   - Ensure the backend server is running on port 5000
   - Check the VITE_API_BASE_URL in your frontend `.env`

3. **Login fails**
   - Verify AUTH_USERNAME and AUTH_PASSWORD in `server/.env`
   - Check browser console for detailed error messages

4. **CORS errors**
   - Ensure FRONTEND_URL is correctly set in backend configuration
   - Verify both servers are running on expected ports

5. **TypeScript errors**
   - Run `npm install` to ensure all dependencies are installed
   - Check that all required files are present

### Development Tips

- Use browser developer tools to inspect API calls
- Check backend logs for detailed error information
- Ensure both frontend and backend are running simultaneously
- Use the health check endpoints to verify connectivity

## 📝 API Data Structures

The application handles complex nested JSON data from the ARW API:

- **Carriers**: Simple list with codes and names
- **MYGA Products**: Rates, premiums, withdrawal provisions
- **Annuity Details**: Complex nested structures including:
  - Surrender schedules by state/age/premium
  - Account options with rate bands
  - Withdrawal provisions and restrictions

## 🔒 Security Features

- JWT-based authentication
- Rate limiting (100 requests per 15 minutes)
- CORS protection
- Input validation
- Secure headers with Helmet
- Environment-based configuration

## 📈 Performance Features

- Pagination for large datasets
- Efficient API caching
- Optimized React rendering
- Lazy loading of components
- Compressed responses

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
1. Check the troubleshooting section
2. Review the API documentation
3. Check backend logs for detailed error information
4. Ensure all environment variables are properly configured

---

**Note**: This application requires a valid ARW API bearer token to function. Contact your ARW API provider for access credentials.
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const config = {
  // Server Configuration
  server: {
    port: process.env.PORT || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000'
  },

  // ARW API Configuration
  arwApi: {
    baseUrl: process.env.ARW_API_BASE_URL || 'https://api.annuityratewatch.com/rest',
    bearerToken: process.env.ARW_BEARER_TOKEN || '7DCDD86207C94A30213A45BFD46E5B02',
    timeout: parseInt(process.env.ARW_API_TIMEOUT) || 30000,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  },

  // Authentication Configuration
  auth: {
    username: process.env.AUTH_USERNAME || 'admin',
    password: process.env.AUTH_PASSWORD || 'password123',
    jwtSecret: process.env.JWT_SECRET || 'default_jwt_secret_change_in_production',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h'
  },

  // OpenAI Configuration
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
    maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS) || 1000,
    temperature: parseFloat(process.env.OPENAI_TEMPERATURE) || 0.7
  },

  // Rate Limiting Configuration
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info'
  },

  // API Endpoints Configuration
  endpoints: {
    carrierList: '/common/carrier/list',
    mygaRates: '/rates/v3/myga',
    annuitySearch: '/annuities/search',
    annuityDetails: '/annuities/details'
  }
};

// Validation function
export const validateConfig = () => {
  const requiredEnvVars = [
    'ARW_BEARER_TOKEN'
  ];

  const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);
  
  if (missing.length > 0) {
    console.error('Missing required environment variables:', missing);
    console.error('Please check your .env file and ensure all required variables are set.');
    return false;
  }

  if (!config.arwApi.bearerToken) {
    console.error('ARW_BEARER_TOKEN is required but not provided');
    return false;
  }

  return true;
};

export default config;
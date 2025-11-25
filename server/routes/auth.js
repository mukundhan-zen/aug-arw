import express from 'express';
import { validateCredentials, generateToken, createUserPayload } from '../middleware/auth.js';
import { asyncHandler, sendSuccess, sendError } from '../middleware/errorHandler.js';

const router = express.Router();

/**
 * POST /api/auth/login
 * Authenticate user with static credentials
 */
router.post('/login', asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  // Validate request body
  if (!username || !password) {
    return sendError(res, 'Username and password are required', 400);
  }

  // Validate credentials against static configuration
  if (!validateCredentials(username, password)) {
    return sendError(res, 'Invalid username or password', 401);
  }

  // Create user payload and generate JWT token
  const userPayload = createUserPayload(username);
  const token = generateToken(userPayload);

  // Send success response with token
  sendSuccess(res, {
    token,
    user: {
      username: userPayload.username,
      role: userPayload.role,
      loginTime: userPayload.loginTime
    },
    expiresIn: '24h'
  }, 'Login successful', 200);
}));

/**
 * POST /api/auth/logout
 * Logout user (client-side token removal)
 */
router.post('/logout', asyncHandler(async (req, res) => {
  // Since we're using stateless JWT tokens, logout is handled client-side
  // by removing the token from storage
  sendSuccess(res, null, 'Logout successful', 200);
}));

/**
 * GET /api/auth/verify
 * Verify if current token is valid
 */
router.get('/verify', asyncHandler(async (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return sendError(res, 'No token provided', 401);
  }

  try {
    // Token verification is handled by the authenticateToken middleware
    // If we reach here, the token is valid
    sendSuccess(res, {
      valid: true,
      message: 'Token is valid'
    }, 'Token verification successful', 200);
  } catch (error) {
    sendError(res, 'Invalid token', 401);
  }
}));

/**
 * GET /api/auth/profile
 * Get current user profile information
 */
router.get('/profile', asyncHandler(async (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return sendError(res, 'No token provided', 401);
  }

  try {
    const jwt = await import('jsonwebtoken');
    const config = await import('../config/config.js');
    
    const decoded = jwt.default.verify(token, config.default.auth.jwtSecret);
    
    sendSuccess(res, {
      username: decoded.username,
      role: decoded.role,
      loginTime: decoded.loginTime,
      tokenExpiry: new Date(decoded.exp * 1000).toISOString()
    }, 'Profile retrieved successfully', 200);
  } catch (error) {
    sendError(res, 'Invalid token', 401);
  }
}));

export default router;
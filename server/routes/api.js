import express from 'express';
import arwApiService from '../services/arwApiService.js';
import { asyncHandler, sendSuccess, sendError } from '../middleware/errorHandler.js';

const router = express.Router();

/**
 * GET /api/arw/health
 * Health check for ARW API connectivity
 */
router.get('/health', asyncHandler(async (req, res) => {
  const healthStatus = await arwApiService.healthCheck();
  
  if (healthStatus.status === 'healthy') {
    sendSuccess(res, healthStatus, 'ARW API is healthy', 200);
  } else {
    sendError(res, 'ARW API is unhealthy', healthStatus.statusCode, healthStatus);
  }
}));

/**
 * GET /api/arw/carriers
 * Get list of all available carriers
 */
router.get('/carriers', asyncHandler(async (req, res) => {
  const data = await arwApiService.getCarrierList();
  sendSuccess(res, data, 'Carriers retrieved successfully', 200);
}));

/**
 * GET /api/arw/myga-rates
 * Get MYGA rates with optional pagination
 * Query parameters:
 * - limit: Number of records to return
 * - page: Page number
 * - nextRate: Include next rate data (true/false)
 */
router.get('/myga-rates', asyncHandler(async (req, res) => {
  const { limit, page, nextRate } = req.query;
  
  const params = {};
  if (limit) params.limit = parseInt(limit);
  if (page) params.page = parseInt(page);
  if (nextRate !== undefined) params.nextRate = nextRate === 'true';

  const data = await arwApiService.getMYGARates(params);
  sendSuccess(res, data, 'MYGA rates retrieved successfully', 200);
}));

/**
 * POST /api/arw/annuities/search
 * Search annuity products
 * Body parameters:
 * - age: Age of annuitant (required)
 * - state: State abbreviation (required)
 * - type: Annuity type - MYGA, Fixed, FIA (required)
 * - amount: Premium amount (required)
 * - qualified: Qualified funds indicator (required)
 * - limit: Results limit (optional)
 * - page: Page number (optional)
 */
router.post('/annuities/search', asyncHandler(async (req, res) => {
  const { age, state, type, amount, qualified, limit, page } = req.body;

  // Validate required fields
  if (!age || !state || !type || amount === undefined || qualified === undefined) {
    return sendError(res, 'Missing required fields: age, state, type, amount, qualified', 400);
  }

  // Validate field types and values
  if (typeof age !== 'number' || age < 0 || age > 120) {
    return sendError(res, 'Age must be a number between 0 and 120', 400);
  }

  if (typeof state !== 'string' || state.length !== 2) {
    return sendError(res, 'State must be a 2-letter abbreviation', 400);
  }

  if (!['MYGA', 'Fixed', 'FIA'].includes(type)) {
    return sendError(res, 'Type must be one of: MYGA, Fixed, FIA', 400);
  }

  if (typeof amount !== 'number' || amount < 0) {
    return sendError(res, 'Amount must be a positive number', 400);
  }

  if (typeof qualified !== 'boolean') {
    return sendError(res, 'Qualified must be a boolean value', 400);
  }

  const searchCriteria = {
    age,
    state: state.toUpperCase(),
    type,
    amount,
    qualified
  };

  if (limit) searchCriteria.limit = parseInt(limit);
  if (page) searchCriteria.page = parseInt(page);

  const data = await arwApiService.searchAnnuities(searchCriteria);
  sendSuccess(res, data, 'Annuity search completed successfully', 200);
}));

/**
 * POST /api/arw/annuities/details
 * Get detailed annuity information
 * Body parameters (multiple request formats supported):
 * 
 * Format 1 - Using search results:
 * - request_id: Request ID from search
 * - annuity_code_list: Array of annuity codes
 * 
 * Format 2 - Direct search:
 * - carrierCode: Carrier code filter
 * - age: Age for search
 * - state: State for search
 * - amount: Amount for search
 * - type: Type for search
 * - qualified: Qualified indicator
 * - limit: Results limit
 * - page: Page number
 * 
 * Format 3 - All annuities (empty body)
 */
router.post('/annuities/details', asyncHandler(async (req, res) => {
  const requestData = req.body;

  // If using search results format, validate required fields
  if (requestData.request_id && !requestData.annuity_code_list) {
    return sendError(res, 'annuity_code_list is required when using request_id', 400);
  }

  if (requestData.annuity_code_list && !Array.isArray(requestData.annuity_code_list)) {
    return sendError(res, 'annuity_code_list must be an array', 400);
  }

  // If using direct search format, validate types
  if (requestData.age && (typeof requestData.age !== 'number' || requestData.age < 0 || requestData.age > 120)) {
    return sendError(res, 'Age must be a number between 0 and 120', 400);
  }

  if (requestData.state && (typeof requestData.state !== 'string' || requestData.state.length !== 2)) {
    return sendError(res, 'State must be a 2-letter abbreviation', 400);
  }

  if (requestData.type && !['MYGA', 'Fixed', 'FIA'].includes(requestData.type)) {
    return sendError(res, 'Type must be one of: MYGA, Fixed, FIA', 400);
  }

  if (requestData.amount && (typeof requestData.amount !== 'number' || requestData.amount < 0)) {
    return sendError(res, 'Amount must be a positive number', 400);
  }

  if (requestData.qualified !== undefined && typeof requestData.qualified !== 'boolean') {
    return sendError(res, 'Qualified must be a boolean value', 400);
  }

  // Normalize state to uppercase if provided
  if (requestData.state) {
    requestData.state = requestData.state.toUpperCase();
  }

  const data = await arwApiService.getAnnuityDetails(requestData);
  sendSuccess(res, data, 'Annuity details retrieved successfully', 200);
}));

/**
 * GET /api/arw/annuities/details/carrier/:carrierCode
 * Get annuity details filtered by carrier code
 * Path parameters:
 * - carrierCode: Carrier code to filter by
 * Query parameters:
 * - limit: Results limit
 * - page: Page number
 */
router.get('/annuities/details/carrier/:carrierCode', asyncHandler(async (req, res) => {
  const { carrierCode } = req.params;
  const { limit = 50, page = 1 } = req.query;

  if (!carrierCode) {
    return sendError(res, 'Carrier code is required', 400);
  }

  const data = await arwApiService.getAnnuityDetailsByCarrier(
    carrierCode,
    parseInt(limit),
    parseInt(page)
  );
  
  sendSuccess(res, data, `Annuity details for carrier ${carrierCode} retrieved successfully`, 200);
}));

/**
 * GET /api/arw/summary
 * Get summary statistics from all endpoints
 */
router.get('/summary', asyncHandler(async (req, res) => {
  try {
    // Get basic data from each endpoint for summary
    const [carriersData, mygaData] = await Promise.all([
      arwApiService.getCarrierList(),
      arwApiService.getMYGARates({ limit: 1 }) // Just get count
    ]);

    const summary = {
      carriers: {
        total: carriersData.data?.length || 0,
        available: carriersData.data?.length || 0
      },
      mygaProducts: {
        total: mygaData.data?.Recordcount || 0,
        currentPage: mygaData.data?.Page || 1,
        limit: mygaData.data?.Limit || 50
      },
      apiStatus: 'healthy',
      lastUpdated: new Date().toISOString()
    };

    sendSuccess(res, summary, 'Summary data retrieved successfully', 200);
  } catch (error) {
    // If any API call fails, still return partial summary
    const summary = {
      carriers: { total: 0, available: 0 },
      mygaProducts: { total: 0, currentPage: 1, limit: 50 },
      apiStatus: 'error',
      lastUpdated: new Date().toISOString(),
      error: error.message
    };

    sendSuccess(res, summary, 'Partial summary data retrieved', 200);
  }
}));

export default router;
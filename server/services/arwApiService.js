import axios from 'axios';
import config from '../config/config.js';
import { APIError } from '../middleware/errorHandler.js';

/**
 * ARW API Service class to handle all external API calls
 */
class ARWApiService {
  constructor() {
    // Create axios instance with default configuration
    this.client = axios.create({
      baseURL: config.arwApi.baseUrl,
      timeout: config.arwApi.timeout,
      headers: {
        ...config.arwApi.headers,
        'Authorization': `Bearer ${config.arwApi.bearerToken}`
      }
    });

    // Add request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(`🔄 ARW API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('❌ ARW API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for logging and error handling
    this.client.interceptors.response.use(
      (response) => {
        console.log(`✅ ARW API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error('❌ ARW API Response Error:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          url: error.config?.url,
          message: error.message
        });
        return Promise.reject(this.handleApiError(error));
      }
    );
  }

  /**
   * Handle and transform API errors
   * @param {Error} error - Axios error object
   * @returns {APIError} Transformed API error
   */
  handleApiError(error) {
    if (error.response) {
      // The request was made and the server responded with a status code
      const { status, data } = error.response;
      const message = data?.error || data?.message || `ARW API Error: ${status}`;
      return new APIError(message, status);
    } else if (error.request) {
      // The request was made but no response was received
      return new APIError('ARW API is not responding', 503);
    } else {
      // Something happened in setting up the request
      return new APIError('Request configuration error', 500);
    }
  }

  /**
   * Get list of all available carriers
   * @returns {Promise<Object>} Carrier list response
   */
  async getCarrierList() {
    try {
      const response = await this.client.get(config.endpoints.carrierList);
      return response.data;
    } catch (error) {
      throw this.handleApiError(error);
    }
  }

  /**
   * Get MYGA rates with optional pagination
   * @param {Object} params - Query parameters
   * @param {number} params.limit - Number of records to return
   * @param {number} params.page - Page number
   * @param {boolean} params.nextRate - Include next rate data
   * @returns {Promise<Object>} MYGA rates response
   */
  async getMYGARates(params = {}) {
    try {
      const queryParams = new URLSearchParams();
      
      if (params.limit) queryParams.append('Limit', params.limit);
      if (params.page) queryParams.append('Page', params.page);
      if (params.nextRate !== undefined) queryParams.append('NextRate', params.nextRate);

      const url = `${config.endpoints.mygaRates}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await this.client.get(url);
      return response.data;
    } catch (error) {
      throw this.handleApiError(error);
    }
  }

  /**
   * Search annuity products
   * @param {Object} searchCriteria - Search parameters
   * @param {number} searchCriteria.age - Age of annuitant
   * @param {string} searchCriteria.state - State abbreviation
   * @param {string} searchCriteria.type - Annuity type (MYGA, Fixed, FIA)
   * @param {number} searchCriteria.amount - Premium amount
   * @param {boolean} searchCriteria.qualified - Qualified funds indicator
   * @param {number} searchCriteria.limit - Results limit
   * @param {number} searchCriteria.page - Page number
   * @returns {Promise<Object>} Search results response
   */
  async searchAnnuities(searchCriteria) {
    try {
      const { limit, ...bodyParams } = searchCriteria;
      const queryParams = new URLSearchParams();
      
      if (limit) queryParams.append('Limit', limit);

      const url = `${config.endpoints.annuitySearch}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await this.client.post(url, bodyParams);
      return response.data;
    } catch (error) {
      throw this.handleApiError(error);
    }
  }

  /**
   * Get detailed annuity information
   * @param {Object} requestData - Request parameters
   * @param {string} requestData.request_id - Request ID from search
   * @param {Array<string>} requestData.annuity_code_list - List of annuity codes
   * @param {string} requestData.carrierCode - Carrier code filter
   * @param {number} requestData.age - Age for direct search
   * @param {string} requestData.state - State for direct search
   * @param {number} requestData.amount - Amount for direct search
   * @param {string} requestData.type - Type for direct search
   * @param {boolean} requestData.qualified - Qualified indicator
   * @param {number} requestData.limit - Results limit
   * @param {number} requestData.page - Page number
   * @returns {Promise<Object>} Detailed annuity information
   */
  async getAnnuityDetails(requestData = {}) {
    try {
      const response = await this.client.post(config.endpoints.annuityDetails, requestData);
      return response.data;
    } catch (error) {
      throw this.handleApiError(error);
    }
  }

  /**
   * Get annuity details by carrier code
   * @param {string} carrierCode - Carrier code to filter by
   * @param {number} limit - Results limit
   * @param {number} page - Page number
   * @returns {Promise<Object>} Carrier-specific annuity details
   */
  async getAnnuityDetailsByCarrier(carrierCode, limit = 50, page = 1) {
    return this.getAnnuityDetails({
      carrierCode,
      limit,
      page
    });
  }

  /**
   * Health check for ARW API connectivity
   * @returns {Promise<Object>} Health check result
   */
  async healthCheck() {
    try {
      // Use carrier list as a simple health check endpoint
      const response = await this.client.get(config.endpoints.carrierList);
      return {
        status: 'healthy',
        responseTime: response.headers['x-response-time'] || 'unknown',
        statusCode: response.status
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        statusCode: error.statusCode || 500
      };
    }
  }
}

// Create and export singleton instance
const arwApiService = new ARWApiService();
export default arwApiService;
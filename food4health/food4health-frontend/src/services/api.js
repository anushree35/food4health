/**
 * API Service Layer for Food4Health Management System
 * 
 * This module centralizes all API calls to the Flask backend.
 * Benefits of this pattern:
 * 1. Single source of truth for API configuration
 * 2. Consistent error handling across the app
 * 3. Easy to mock for testing
 * 4. Simple to update if API endpoints change
 */

// Base URL for API requests - uses environment variable in production
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Custom error class for API errors
 * Provides structured error information for UI handling
 */
export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

/**
 * Generic fetch wrapper with error handling
 * 
 * @param {string} endpoint - API endpoint (without base URL)
 * @param {object} options - Fetch options (method, body, etc.)
 * @returns {Promise<any>} - Parsed JSON response
 * @throws {ApiError} - On non-2xx responses
 */
async function fetchApi(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  
  const mergedOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };
  
  try {
    const response = await fetch(url, mergedOptions);
    const data = await response.json();
    
    if (!response.ok) {
      throw new ApiError(
        data.error || 'An error occurred',
        response.status,
        data.details || null
      );
    }
    
    return data;
  } catch (error) {
    // Re-throw ApiErrors as-is
    if (error instanceof ApiError) {
      throw error;
    }
    
    // Network errors or JSON parsing errors
    throw new ApiError(
      'Unable to connect to server. Please check your connection.',
      0
    );
  }
}

// =============================================================================
// INVENTORY API
// =============================================================================

export const inventoryApi = {
  /**
   * Get all inventory items
   * @returns {Promise<Array>} List of inventory items
   */
  getAll: () => fetchApi('/inventory'),
  
  /**
   * Get a single inventory item by ID
   * @param {number} id - Item ID
   * @returns {Promise<Object>} Inventory item
   */
  getById: (id) => fetchApi(`/inventory/${id}`),
  
  /**
   * Create a new inventory item
   * @param {Object} item - Item data
   * @returns {Promise<Object>} Created item
   */
  create: (item) => fetchApi('/inventory', {
    method: 'POST',
    body: JSON.stringify(item),
  }),
  
  /**
   * Update an existing inventory item
   * @param {number} id - Item ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<Object>} Updated item
   */
  update: (id, updates) => fetchApi(`/inventory/${id}`, {
    method: 'PUT',
    body: JSON.stringify(updates),
  }),
  
  /**
   * Delete an inventory item
   * @param {number} id - Item ID
   * @returns {Promise<Object>} Deletion confirmation
   */
  delete: (id) => fetchApi(`/inventory/${id}`, {
    method: 'DELETE',
  }),
};

// =============================================================================
// PATIENT VISITS API
// =============================================================================

export const visitsApi = {
  /**
   * Get all patient visits with optional filtering
   * @param {Object} params - Query parameters (patient_id, limit, offset)
   * @returns {Promise<Array>} List of visits
   */
  getAll: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `/visits?${queryString}` : '/visits';
    return fetchApi(endpoint);
  },
  
  /**
   * Get a single visit by ID
   * @param {number} id - Visit ID
   * @returns {Promise<Object>} Visit record
   */
  getById: (id) => fetchApi(`/visits/${id}`),
  
  /**
   * Create a new patient visit (also deducts inventory)
   * @param {Object} visitData - Visit data with patient_id and items_received
   * @returns {Promise<Object>} Created visit with deduction details
   */
  create: (visitData) => fetchApi('/visits', {
    method: 'POST',
    body: JSON.stringify(visitData),
  }),
};

// =============================================================================
// DONORS API
// =============================================================================

export const donorsApi = {
  /**
   * Get all registered donors
   * @returns {Promise<Array>} List of donors
   */
  getAll: () => fetchApi('/donors'),
  
  /**
   * Get a donor with their donation history
   * @param {number} id - Donor ID
   * @returns {Promise<Object>} Donor with donations array
   */
  getById: (id) => fetchApi(`/donors/${id}`),
  
  /**
   * Register a new donor
   * @param {Object} donor - Donor data
   * @returns {Promise<Object>} Created donor
   */
  create: (donor) => fetchApi('/donors', {
    method: 'POST',
    body: JSON.stringify(donor),
  }),
};

// =============================================================================
// DONATIONS API
// =============================================================================

export const donationsApi = {
  /**
   * Get all donations
   * @returns {Promise<Array>} List of donations
   */
  getAll: () => fetchApi('/donations'),
  
  /**
   * Log a new donation (also updates inventory)
   * @param {Object} donation - Donation data with donor_id and items_donated
   * @returns {Promise<Object>} Created donation with inventory updates
   */
  create: (donation) => fetchApi('/donations', {
    method: 'POST',
    body: JSON.stringify(donation),
  }),
};

// =============================================================================
// ANALYTICS API
// =============================================================================

export const analyticsApi = {
  /**
   * Get summary statistics for dashboard
   * @returns {Promise<Object>} Summary stats
   */
  getSummary: () => fetchApi('/analytics/summary'),
  
  /**
   * Get top distributed items
   * @returns {Promise<Array>} Top items with quantities
   */
  getTopItems: () => fetchApi('/analytics/top-items'),
  
  /**
   * Get patient visit timeline
   * @param {number} days - Number of days to include
   * @returns {Promise<Array>} Daily visit counts
   */
  getPatientsTimeline: (days = 30) => fetchApi(`/analytics/patients-timeline?days=${days}`),
  
  /**
   * Get inventory grouped by category
   * @returns {Promise<Array>} Category totals
   */
  getInventoryByCategory: () => fetchApi('/analytics/inventory-by-category'),
  
  /**
   * Get recent activity feed
   * @returns {Promise<Array>} Recent activities
   */
  getRecentActivity: () => fetchApi('/analytics/recent-activity'),
  
  /**
   * Get inventory predictions
   * @returns {Promise<Object>} Predictions with analysis metadata
   */
  getPredictions: () => fetchApi('/analytics/predictions'),
};

// =============================================================================
// HEALTH CHECK
// =============================================================================

export const healthApi = {
  /**
   * Check if the API is healthy
   * @returns {Promise<Object>} Health status
   */
  check: () => fetchApi('/health'),
};

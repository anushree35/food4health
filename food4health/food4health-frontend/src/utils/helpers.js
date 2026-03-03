/**
 * Utility Helper Functions
 * 
 * Pure functions for common operations used throughout the app.
 * Keeping these separate from components improves testability
 * and reusability.
 */

import { DATE_FORMAT_OPTIONS } from './constants';

/**
 * Format a date string for display
 * 
 * @param {string|Date} dateInput - ISO date string or Date object
 * @param {string} format - 'short', 'medium', or 'long'
 * @returns {string} Formatted date string
 */
export function formatDate(dateInput, format = 'medium') {
  if (!dateInput) return 'N/A';
  
  try {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    
    // Check for invalid date
    if (isNaN(date.getTime())) return 'Invalid date';
    
    const options = DATE_FORMAT_OPTIONS[format] || DATE_FORMAT_OPTIONS.medium;
    return date.toLocaleDateString('en-US', options);
  } catch {
    return 'Invalid date';
  }
}

/**
 * Format a number with appropriate decimal places
 * 
 * @param {number} value - Number to format
 * @param {number} decimals - Decimal places (default: 2)
 * @returns {string} Formatted number
 */
export function formatNumber(value, decimals = 2) {
  if (value === null || value === undefined) return '0';
  
  const num = parseFloat(value);
  if (isNaN(num)) return '0';
  
  // Don't show decimals for whole numbers
  if (Number.isInteger(num)) return num.toString();
  
  return num.toFixed(decimals);
}

/**
 * Format currency value
 * 
 * @param {number} value - Amount in dollars
 * @returns {string} Formatted currency string
 */
export function formatCurrency(value) {
  if (value === null || value === undefined) return '$0.00';
  
  const num = parseFloat(value);
  if (isNaN(num)) return '$0.00';
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(num);
}

/**
 * Calculate days until a date
 * 
 * @param {string|Date} dateInput - Target date
 * @returns {number} Days until date (negative if past)
 */
export function daysUntil(dateInput) {
  if (!dateInput) return null;
  
  const target = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const today = new Date();
  
  // Reset time portions for accurate day calculation
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  
  const diffMs = target - today;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Get expiration status for an item
 * 
 * @param {string} expirationDate - ISO date string
 * @returns {Object} { status, label, colorClass }
 */
export function getExpirationStatus(expirationDate) {
  if (!expirationDate) {
    return {
      status: 'none',
      label: 'No expiration date',
      colorClass: 'text-gray-500',
    };
  }
  
  const days = daysUntil(expirationDate);
  
  if (days < 0) {
    return {
      status: 'expired',
      label: 'Expired',
      colorClass: 'text-red-600',
    };
  }
  
  if (days === 0) {
    return {
      status: 'today',
      label: 'Expires today',
      colorClass: 'text-red-600',
    };
  }
  
  if (days <= 3) {
    return {
      status: 'critical',
      label: `Expires in ${days} day${days === 1 ? '' : 's'}`,
      colorClass: 'text-red-600',
    };
  }
  
  if (days <= 7) {
    return {
      status: 'warning',
      label: `Expires in ${days} days`,
      colorClass: 'text-orange-600',
    };
  }
  
  return {
    status: 'ok',
    label: `Expires in ${days} days`,
    colorClass: 'text-green-600',
  };
}

/**
 * Get relative time string (e.g., "2 hours ago")
 * 
 * @param {string|Date} dateInput - Timestamp
 * @returns {string} Relative time string
 */
export function getRelativeTime(dateInput) {
  if (!dateInput) return 'Unknown';
  
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const now = new Date();
  const diffMs = now - date;
  
  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(diffMs / 3600000);
  const days = Math.floor(diffMs / 86400000);
  
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  
  return formatDate(date, 'short');
}

/**
 * Truncate text with ellipsis
 * 
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export function truncate(text, maxLength = 50) {
  if (!text || text.length <= maxLength) return text || '';
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Debounce a function
 * 
 * @param {Function} fn - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
export function debounce(fn, delay = 300) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Generate a simple unique ID
 * 
 * @returns {string} Unique identifier
 */
export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Validate email format
 * 
 * @param {string} email - Email to validate
 * @returns {boolean} Whether email is valid
 */
export function isValidEmail(email) {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone number format
 * 
 * @param {string} phone - Phone number to validate
 * @returns {boolean} Whether phone is valid
 */
export function isValidPhone(phone) {
  if (!phone) return false;
  // Accept various formats: (555) 123-4567, 555-123-4567, 5551234567
  const phoneRegex = /^[\d\s\-().+]+$/;
  const digits = phone.replace(/\D/g, '');
  return phoneRegex.test(phone) && digits.length >= 10;
}

/**
 * Sort array of objects by a key
 * 
 * @param {Array} array - Array to sort
 * @param {string} key - Key to sort by
 * @param {string} direction - 'asc' or 'desc'
 * @returns {Array} Sorted array
 */
export function sortBy(array, key, direction = 'asc') {
  return [...array].sort((a, b) => {
    const aVal = a[key];
    const bVal = b[key];
    
    if (aVal === bVal) return 0;
    if (aVal === null || aVal === undefined) return 1;
    if (bVal === null || bVal === undefined) return -1;
    
    const comparison = aVal < bVal ? -1 : 1;
    return direction === 'asc' ? comparison : -comparison;
  });
}

/**
 * Group array of objects by a key
 * 
 * @param {Array} array - Array to group
 * @param {string} key - Key to group by
 * @returns {Object} Grouped object
 */
export function groupBy(array, key) {
  return array.reduce((groups, item) => {
    const groupKey = item[key] || 'Other';
    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(item);
    return groups;
  }, {});
}

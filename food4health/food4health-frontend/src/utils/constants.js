/**
 * Application Constants
 * 
 * Centralizing constants makes the codebase more maintainable:
 * - Easy to update values in one place
 * - Prevents typos from hardcoded strings
 * - Provides documentation for magic numbers
 */

// Food categories used throughout the application
export const FOOD_CATEGORIES = [
  'Produce',
  'Protein',
  'Grains',
  'Dairy',
  'Canned Goods',
  'Frozen',
  'Beverages',
  'Snacks',
  'Other',
];

// Units of measurement for inventory items
export const UNITS = [
  { value: 'units', label: 'units' },
  { value: 'lbs', label: 'lbs' },
  { value: 'oz', label: 'oz' },
  { value: 'cans', label: 'cans' },
  { value: 'boxes', label: 'boxes' },
  { value: 'loaves', label: 'loaves' },
  { value: 'bags', label: 'bags' },
  { value: 'gallons', label: 'gallons' },
  { value: 'quarts', label: 'quarts' },
  { value: 'dozen', label: 'dozen' },
];

// Threshold for low stock alerts
export const LOW_STOCK_THRESHOLD = 10;

// Number of days to analyze for predictions
export const PREDICTION_ANALYSIS_DAYS = 60;

// Number of days ahead to predict stockouts
export const PREDICTION_HORIZON_DAYS = 14;

// Navigation items for the main menu
export const NAV_ITEMS = [
  { id: 'inventory', label: 'Inventory', icon: '📦' },
  { id: 'checkin', label: 'Patient Check-In', icon: '👤' },
  { id: 'analytics', label: 'Analytics', icon: '📊' },
  { id: 'donors', label: 'Donors', icon: '❤️' },
  { id: 'predictions', label: 'Predictions', icon: '🔮' },
];

// Color scheme for charts (matches Tailwind theme)
export const CHART_COLORS = {
  primary: 'rgba(0, 115, 230, 0.8)',
  secondary: 'rgba(0, 153, 85, 0.8)',
  warning: 'rgba(255, 159, 64, 0.8)',
  danger: 'rgba(255, 99, 132, 0.8)',
  purple: 'rgba(153, 102, 255, 0.8)',
  cyan: 'rgba(54, 162, 235, 0.8)',
  yellow: 'rgba(255, 206, 86, 0.8)',
  teal: 'rgba(75, 192, 192, 0.8)',
};

// Palette for pie charts and category displays
export const CATEGORY_COLORS = [
  CHART_COLORS.primary,
  CHART_COLORS.secondary,
  CHART_COLORS.warning,
  CHART_COLORS.danger,
  CHART_COLORS.purple,
  CHART_COLORS.cyan,
  CHART_COLORS.yellow,
  CHART_COLORS.teal,
];

// Date formatting options
export const DATE_FORMAT_OPTIONS = {
  short: { month: 'short', day: 'numeric' },
  medium: { year: 'numeric', month: 'short', day: 'numeric' },
  long: { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' },
};

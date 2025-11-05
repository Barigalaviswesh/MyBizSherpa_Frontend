/**
 * Application configuration
 */

// API Base URL - uses environment variable with fallback to localhost
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

// Log the current API URL for debugging
console.log(`🌐 API Base URL: ${API_BASE_URL}`);
/**
 * Centralized API Configuration for Ba Na SmartLink
 * Automatically picks VITE_API_BASE_URL from environment variable (set in .env or Vercel),
 * and falls back gracefully to 'http://localhost:3000' during local development.
 */

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

// Remove trailing slash if present for clean string concatenation
export const API_BASE_URL = rawBaseUrl.replace(/\/$/, '');

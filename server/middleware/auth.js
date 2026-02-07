/**
 * Authentication Middleware
 * Verify Firebase ID tokens for protected routes
 * 
 * @module server/middleware/auth
 */

import { auth } from '../config/firebase-admin.js';
import { logger } from '../utils/logger.js';

/**
 * Authenticate user by verifying Firebase ID token
 * Adds user info to req.user
 */
export const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logger.warn('[Auth Middleware] No token provided');
      return res.status(401).json({
        success: false,
        message: 'No authentication token provided',
      });
    }

    const idToken = authHeader.split('Bearer ')[1];

    logger.info('[Auth Middleware] Verifying token');

    const decodedToken = await auth.verifyIdToken(idToken);

    // Add user info to request
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      role: decodedToken.role || 'farmer',
    };

    logger.info('[Auth Middleware] Token verified', { uid: decodedToken.uid });

    next();
  } catch (error) {
    logger.error('[Auth Middleware] Token verification failed', { error: error.message });
    res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token',
      error: error.message,
    });
  }
};

/**
 * Check if user has admin role
 */
export const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (req.user.role !== 'admin') {
      logger.warn('[Auth Middleware] Admin access denied', { uid: req.user.uid });
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    logger.info('[Auth Middleware] Admin access granted', { uid: req.user.uid });
    next();
  } catch (error) {
    logger.error('[Auth Middleware] Admin check failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Authorization check failed',
      error: error.message,
    });
  }
};

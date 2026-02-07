/**
 * Authentication Routes
 * Handle user authentication verification and token validation
 * 
 * @module server/routes/auth
 */

import express from 'express';
import { auth } from '../config/firebase-admin.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

/**
 * Verify ID token
 * POST /api/auth/verify
 */
router.post('/verify', async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      logger.warn('[Auth] Token verification failed: No token provided');
      return res.status(400).json({
        success: false,
        message: 'ID token is required',
      });
    }

    logger.info('[Auth] Verifying ID token');
    const decodedToken = await auth.verifyIdToken(idToken);

    logger.info('[Auth] Token verified successfully', { uid: decodedToken.uid });

    res.json({
      success: true,
      uid: decodedToken.uid,
      email: decodedToken.email,
    });
  } catch (error) {
    logger.error('[Auth] Token verification error:', { error: error.message });
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
      error: error.message,
    });
  }
});

/**
 * Get user claims
 * GET /api/auth/claims/:uid
 */
router.get('/claims/:uid', async (req, res) => {
  try {
    const { uid } = req.params;

    logger.info('[Auth] Fetching user claims', { uid });
    const user = await auth.getUser(uid);

    res.json({
      success: true,
      claims: user.customClaims || {},
      email: user.email,
      emailVerified: user.emailVerified,
    });
  } catch (error) {
    logger.error('[Auth] Error fetching user claims:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user claims',
      error: error.message,
    });
  }
});

export default router;

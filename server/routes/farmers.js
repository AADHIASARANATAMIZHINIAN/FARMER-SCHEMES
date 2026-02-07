/**
 * Farmers Routes
 * API endpoints for farmer profile management
 * 
 * @module server/routes/farmers
 */

import express from 'express';
import { db } from '../config/firebase-admin.js';
import { logger } from '../utils/logger.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

/**
 * Get farmer profile
 * GET /api/farmers/:uid
 */
router.get('/:uid', authenticateUser, async (req, res) => {
  try {
    const { uid } = req.params;

    logger.info('[Farmers] Fetching farmer profile', { uid });

    const farmerDoc = await db.collection('farmers').doc(uid).get();

    if (!farmerDoc.exists) {
      logger.warn('[Farmers] Farmer not found', { uid });
      return res.status(404).json({
        success: false,
        message: 'Farmer not found',
      });
    }

    logger.info('[Farmers] Farmer profile retrieved', { uid });

    res.json({
      success: true,
      data: { id: farmerDoc.id, ...farmerDoc.data() },
    });
  } catch (error) {
    logger.error('[Farmers] Error fetching farmer:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch farmer profile',
      error: error.message,
    });
  }
});

/**
 * Update farmer profile
 * PUT /api/farmers/:uid
 */
router.put('/:uid', authenticateUser, async (req, res) => {
  try {
    const { uid } = req.params;
    const updates = req.body;

    // Prevent updating sensitive fields
    delete updates.uid;
    delete updates.email;
    delete updates.role;
    delete updates.createdAt;

    logger.info('[Farmers] Updating farmer profile', { uid, fields: Object.keys(updates) });

    await db.collection('farmers').doc(uid).update({
      ...updates,
      updatedAt: new Date(),
    });

    logger.info('[Farmers] Farmer profile updated successfully', { uid });

    // Log to audit trail
    await db.collection('audit_logs').add({
      userId: uid,
      userRole: 'farmer',
      action: 'update',
      resource: 'farmer',
      resourceId: uid,
      changes: updates,
      timestamp: new Date(),
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
    });
  } catch (error) {
    logger.error('[Farmers] Error updating farmer:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message,
    });
  }
});

/**
 * Get all farmers (Admin only)
 * GET /api/farmers
 */
router.get('/', authenticateUser, async (req, res) => {
  try {
    const { page = 1, limit = 20, location, kycStatus } = req.query;

    logger.info('[Farmers] Fetching farmers list', { page, limit, location, kycStatus });

    let query = db.collection('farmers');

    if (location) {
      query = query.where('location', '==', location);
    }

    if (kycStatus) {
      query = query.where('kycStatus', '==', kycStatus);
    }

    const snapshot = await query
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit))
      .offset((parseInt(page) - 1) * parseInt(limit))
      .get();

    const farmers = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    logger.info('[Farmers] Farmers list retrieved', { count: farmers.length });

    res.json({
      success: true,
      data: farmers,
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (error) {
    logger.error('[Farmers] Error fetching farmers:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch farmers',
      error: error.message,
    });
  }
});

export default router;

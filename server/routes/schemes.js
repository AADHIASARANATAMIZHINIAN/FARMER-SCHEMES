/**
 * Schemes Routes
 * API endpoints for government schemes management
 * 
 * @module server/routes/schemes
 */

import express from 'express';
import { db } from '../config/firebase-admin.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

/**
 * Get all active schemes with filtering
 * GET /api/schemes
 */
router.get('/', async (req, res) => {
  try {
    const { state, schemeType, status = 'active', page = 1, limit = 50 } = req.query;

    logger.info('[Schemes] Fetching schemes', { state, schemeType, status });

    // Build query without where clause first to get all data, then filter in memory
    let query = db.collection('schemes');

    // Get schemes and filter in memory to avoid composite index requirements
    const snapshot = await query.limit(200).get();

    let schemes = snapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data(),
      }))
      .filter(scheme => {
        // Filter by status
        if (scheme.status !== status) return false;

        // Filter by schemeType
        if (schemeType && scheme.schemeType !== schemeType) return false;

        // Filter by state
        if (state && state !== 'all') {
          if (scheme.state !== state && scheme.state !== 'All India') return false;
        }

        return true;
      })
      // Sort by createdAt descending
      .sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt);
        const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt);
        return dateB - dateA;
      })
      // Paginate
      .slice((parseInt(page) - 1) * parseInt(limit), parseInt(page) * parseInt(limit));

    logger.info('[Schemes] Schemes retrieved', { count: schemes.length });

    res.json({
      success: true,
      data: schemes,
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (error) {
    logger.error('[Schemes] Error fetching schemes:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch schemes',
      error: error.message,
    });
  }
});

/**
 * Get scheme by ID
 * GET /api/schemes/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    logger.info('[Schemes] Fetching scheme', { id });

    const schemeDoc = await db.collection('schemes').doc(id).get();

    if (!schemeDoc.exists) {
      logger.warn('[Schemes] Scheme not found', { id });
      return res.status(404).json({
        success: false,
        message: 'Scheme not found',
      });
    }

    logger.info('[Schemes] Scheme retrieved', { id });

    res.json({
      success: true,
      data: { id: schemeDoc.id, ...schemeDoc.data() },
    });
  } catch (error) {
    logger.error('[Schemes] Error fetching scheme:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch scheme',
      error: error.message,
    });
  }
});

/**
 * Check eligibility for a scheme
 * POST /api/schemes/:id/check-eligibility
 */
router.post('/:id/check-eligibility', async (req, res) => {
  try {
    const { id } = req.params;
    const { landSize, kycStatus } = req.body;

    logger.info('[Schemes] Checking eligibility', { schemeId: id, landSize, kycStatus });

    const schemeDoc = await db.collection('schemes').doc(id).get();

    if (!schemeDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Scheme not found',
      });
    }

    const scheme = schemeDoc.data();
    const { eligibility } = scheme;

    let isEligible = true;
    const reasons = [];

    // Check land size
    if (eligibility.minLandSize && landSize < eligibility.minLandSize) {
      isEligible = false;
      reasons.push(`Minimum land size requirement: ${eligibility.minLandSize} acres`);
    }

    if (eligibility.maxLandSize && landSize > eligibility.maxLandSize) {
      isEligible = false;
      reasons.push(`Maximum land size allowed: ${eligibility.maxLandSize} acres`);
    }

    // Check KYC
    if (eligibility.kycRequired && kycStatus !== 'approved') {
      isEligible = false;
      reasons.push('KYC verification is required');
    }

    logger.info('[Schemes] Eligibility check complete', { isEligible, reasons });

    res.json({
      success: true,
      isEligible,
      reasons: isEligible ? [] : reasons,
    });
  } catch (error) {
    logger.error('[Schemes] Error checking eligibility:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to check eligibility',
      error: error.message,
    });
  }
});

export default router;

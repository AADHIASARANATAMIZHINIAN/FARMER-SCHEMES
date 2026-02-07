/**
 * Crops Routes
 * API endpoints for crop data management
 * 
 * @module server/routes/crops
 */

import express from 'express';
import { db } from '../config/firebase-admin.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

/**
 * Get all crops with filtering
 * GET /api/crops
 */
router.get('/', async (req, res) => {
  try {
    const { category, season, search, page = 1, limit = 50 } = req.query;

    logger.info('[Crops] Fetching crops', { category, season, search });

    let query = db.collection('crops');

    if (category) {
      query = query.where('category', '==', category);
    }

    if (season) {
      query = query.where('season', 'array-contains', season);
    }

    const snapshot = await query
      .orderBy('name', 'asc')
      .limit(parseInt(limit))
      .offset((parseInt(page) - 1) * parseInt(limit))
      .get();

    let crops = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Client-side search filtering if search term provided
    if (search) {
      const searchLower = search.toLowerCase();
      crops = crops.filter(crop =>
        crop.name.toLowerCase().includes(searchLower) ||
        crop.scientificName?.toLowerCase().includes(searchLower)
      );
    }

    logger.info('[Crops] Crops retrieved', { count: crops.length });

    res.json({
      success: true,
      data: crops,
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (error) {
    logger.error('[Crops] Error fetching crops:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crops',
      error: error.message,
    });
  }
});

/**
 * Get crop by ID
 * GET /api/crops/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    logger.info('[Crops] Fetching crop', { id });

    const cropDoc = await db.collection('crops').doc(id).get();

    if (!cropDoc.exists) {
      logger.warn('[Crops] Crop not found', { id });
      return res.status(404).json({
        success: false,
        message: 'Crop not found',
      });
    }

    logger.info('[Crops] Crop retrieved', { id });

    res.json({
      success: true,
      data: { id: cropDoc.id, ...cropDoc.data() },
    });
  } catch (error) {
    logger.error('[Crops] Error fetching crop:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch crop',
      error: error.message,
    });
  }
});

/**
 * Get pesticides for a crop
 * GET /api/crops/:id/pesticides
 */
router.get('/:id/pesticides', async (req, res) => {
  try {
    const { id } = req.params;

    logger.info('[Crops] Fetching pesticides for crop', { cropId: id });

    const snapshot = await db.collection('pesticides')
      .where('applicableFor', 'array-contains', id)
      .limit(50)
      .get();

    const pesticides = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    logger.info('[Crops] Pesticides retrieved', { count: pesticides.length });

    res.json({
      success: true,
      data: pesticides,
    });
  } catch (error) {
    logger.error('[Crops] Error fetching pesticides:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pesticides',
      error: error.message,
    });
  }
});

export default router;

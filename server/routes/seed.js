/**
 * Seed Routes
 * Admin endpoints for populating initial data
 * 
 * @module routes/seed
 */

import express from 'express';
import { seedAll, seedCrops, seedSchemes } from '../utils/seedData.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

/**
 * POST /api/seed/all
 * Seed all collections with initial data
 */
router.post('/all', async (req, res) => {
  try {
    const { adminToken } = req.body;

    // Verify admin token
    if (!adminToken || adminToken !== process.env.ADMIN_TOKEN) {
      logger.warn('[Seed] Unauthorized seed attempt');
      return res.status(403).json({
        success: false,
        error: 'Unauthorized - Invalid admin token',
      });
    }

    logger.info('[Seed] Admin initiated data seeding');
    const result = await seedAll();

    res.json({
      success: true,
      message: 'All data seeded successfully',
      data: result,
    });
  } catch (error) {
    logger.error('[Seed] Error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to seed data',
    });
  }
});

/**
 * POST /api/seed/crops
 * Seed crops collection only
 */
router.post('/crops', async (req, res) => {
  try {
    const { adminToken } = req.body;

    if (!adminToken || adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized - Invalid admin token',
      });
    }

    logger.info('[Seed] Seeding crops collection');
    const result = await seedCrops();

    res.json({
      success: true,
      message: 'Crops seeded successfully',
      data: result,
    });
  } catch (error) {
    logger.error('[Seed] Error seeding crops:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to seed crops',
    });
  }
});

/**
 * POST /api/seed/schemes
 * Seed schemes collection only
 */
router.post('/schemes', async (req, res) => {
  try {
    const { adminToken } = req.body;

    if (!adminToken || adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized - Invalid admin token',
      });
    }

    logger.info('[Seed] Seeding schemes collection');
    const result = await seedSchemes();

    res.json({
      success: true,
      message: 'Schemes seeded successfully',
      data: result,
    });
  } catch (error) {
    logger.error('[Seed] Error seeding schemes:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to seed schemes',
    });
  }
});

export default router;

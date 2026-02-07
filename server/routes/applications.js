/**
 * Applications Routes
 * API endpoints for scheme application management
 * 
 * @module server/routes/applications
 */

import express from 'express';
import { db } from '../config/firebase-admin.js';
import { logger } from '../utils/logger.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

/**
 * Get applications by farmer ID
 * GET /api/applications/farmer/:farmerId
 */
router.get('/farmer/:farmerId', authenticateUser, async (req, res) => {
  try {
    const { farmerId } = req.params;
    const { status, page = 1, limit = 20 } = req.query;

    logger.info('[Applications] Fetching applications', { farmerId, status });

    let query = db.collection('applications').where('farmerId', '==', farmerId);

    if (status && status !== 'all') {
      query = query.where('status', '==', status);
    }

    const snapshot = await query
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit))
      .offset((parseInt(page) - 1) * parseInt(limit))
      .get();

    const applications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    logger.info('[Applications] Applications retrieved', { count: applications.length });

    res.json({
      success: true,
      data: applications,
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (error) {
    logger.error('[Applications] Error fetching applications:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications',
      error: error.message,
    });
  }
});

/**
 * Get application by ID
 * GET /api/applications/:id
 */
router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;

    logger.info('[Applications] Fetching application', { id });

    const applicationDoc = await db.collection('applications').doc(id).get();

    if (!applicationDoc.exists) {
      logger.warn('[Applications] Application not found', { id });
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    logger.info('[Applications] Application retrieved', { id });

    res.json({
      success: true,
      data: { id: applicationDoc.id, ...applicationDoc.data() },
    });
  } catch (error) {
    logger.error('[Applications] Error fetching application:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to fetch application',
      error: error.message,
    });
  }
});

/**
 * Create new application
 * POST /api/applications
 */
router.post('/', authenticateUser, async (req, res) => {
  try {
    const applicationData = req.body;

    logger.info('[Applications] Creating application', {
      farmerId: applicationData.farmerId,
      schemeId: applicationData.schemeId,
    });

    // Add server timestamp
    applicationData.createdAt = new Date();
    applicationData.updatedAt = new Date();

    const docRef = await db.collection('applications').add(applicationData);

    logger.info('[Applications] Application created', { id: docRef.id });

    // Log to audit trail
    await db.collection('audit_logs').add({
      userId: applicationData.farmerId,
      userRole: 'farmer',
      action: 'create',
      resource: 'application',
      resourceId: docRef.id,
      changes: { status: applicationData.status },
      timestamp: new Date(),
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.status(201).json({
      success: true,
      message: 'Application created successfully',
      applicationId: docRef.id,
    });
  } catch (error) {
    logger.error('[Applications] Error creating application:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to create application',
      error: error.message,
    });
  }
});

/**
 * Update application
 * PUT /api/applications/:id
 */
router.put('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    logger.info('[Applications] Updating application', { id, updates: Object.keys(updates) });

    // Get current application data
    const applicationDoc = await db.collection('applications').doc(id).get();
    if (!applicationDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    const currentData = applicationDoc.data();

    // Add updated timestamp
    updates.updatedAt = new Date();

    // If status is being updated, add to status history
    if (updates.status && updates.status !== currentData.status) {
      const statusEntry = {
        status: updates.status,
        changedBy: req.user?.uid || 'system',
        changedAt: new Date(),
        remarks: updates.statusRemarks || '',
      };

      updates.statusHistory = [
        ...(currentData.statusHistory || []),
        statusEntry,
      ];
    }

    await db.collection('applications').doc(id).update(updates);

    logger.info('[Applications] Application updated', { id });

    // Log to audit trail
    await db.collection('audit_logs').add({
      userId: req.user?.uid || 'system',
      userRole: req.user?.role || 'system',
      action: 'update',
      resource: 'application',
      resourceId: id,
      changes: updates,
      timestamp: new Date(),
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({
      success: true,
      message: 'Application updated successfully',
    });
  } catch (error) {
    logger.error('[Applications] Error updating application:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to update application',
      error: error.message,
    });
  }
});

/**
 * Delete application
 * DELETE /api/applications/:id
 */
router.delete('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;

    logger.info('[Applications] Deleting application', { id });

    const applicationDoc = await db.collection('applications').doc(id).get();
    if (!applicationDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    await db.collection('applications').doc(id).delete();

    logger.info('[Applications] Application deleted', { id });

    // Log to audit trail
    await db.collection('audit_logs').add({
      userId: req.user?.uid || 'system',
      userRole: req.user?.role || 'admin',
      action: 'delete',
      resource: 'application',
      resourceId: id,
      timestamp: new Date(),
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({
      success: true,
      message: 'Application deleted successfully',
    });
  } catch (error) {
    logger.error('[Applications] Error deleting application:', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to delete application',
      error: error.message,
    });
  }
});

export default router;

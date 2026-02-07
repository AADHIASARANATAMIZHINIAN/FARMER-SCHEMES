/**
 * AI Helper Routes
 * Routes for AI bot interactions and ML model management
 * 
 * @module routes/ai
 */

import express from 'express';
import { db } from '../config/firebase-admin.js';
import mlModelService from '../utils/mlModelService.js';
import { knowledgeBase, searchKnowledgeBase, getRandomSuggestions } from '../utils/knowledgeBase.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

/**
 * Initialize ML model on startup (async, non-blocking)
 * Model will be ready shortly after server starts
 */
let modelReady = false;

// Start initialization without blocking
(async () => {
  try {
    await mlModelService.initialize();
    modelReady = true;
    logger.info('[AI Routes] ML model initialized');
  } catch (err) {
    logger.error('[AI Routes] Model initialization error:', err);
  }
})().catch(err => {
  logger.error('[AI Routes] Unhandled initialization error:', err);
});

/**
 * POST /api/ai/chat
 * Process user message and generate AI response
 */
router.post('/chat', async (req, res) => {
  try {
    const { userId, message, context, conversationHistory } = req.body;

    if (!userId || !message) {
      return res.status(400).json({
        success: false,
        error: 'Missing userId or message',
      });
    }

    logger.info(`[AI Chat] Processing message from user ${userId}`);

    // Extract keywords from user message
    const keywords = mlModelService.extractKeywords(message, 5);
    logger.debug('[AI Chat] Extracted keywords:', keywords);

    // Search knowledge base for relevant answers
    const relevantAnswers = searchKnowledgeBase(keywords);
    logger.debug('[AI Chat] Found relevant answers:', relevantAnswers.length);

    let response = '';
    let confidence = 0;
    let usedCategory = 'general';

    if (relevantAnswers.length > 0) {
      const bestMatch = relevantAnswers[0];
      response = bestMatch.answer;
      confidence = Math.min(bestMatch.relevanceScore, 1.0);
      usedCategory = bestMatch.category;
    } else {
      // Fallback response
      response = 'I\'m not sure about that question. Could you provide more details or rephrase your question? You can ask about schemes, applications, crops, documents, or any farming-related questions.';
      confidence = 0.3;
    }

    // Generate contextual suggestions
    const suggestions = [];
    if (context?.userProfile) {
      const contextSuggestions = mlModelService.generateSuggestions(
        context.userProfile,
        conversationHistory || []
      );
      suggestions.push(...contextSuggestions);
    }

    // Add follow-up suggestions if confidence is high
    if (confidence > 0.7) {
      const randomSuggestions = getRandomSuggestions(2);
      suggestions.push(...randomSuggestions);
    }

    // Save interaction to Firestore
    try {
      await db.collection('ai_interactions').add({
        userId,
        timestamp: new Date(),
        userMessage: message,
        botResponse: response,
        confidence,
        category: usedCategory,
        keywords,
      });
      logger.info('[AI Chat] Interaction saved');
    } catch (dbErr) {
      logger.warn('[AI Chat] Failed to save interaction:', dbErr.message);
    }

    // Update user memory if enabled
    let updatedMemory = context;
    if (context) {
      if (!context.previousQuestions) {
        context.previousQuestions = [];
      }
      context.previousQuestions.push({
        question: message,
        category: usedCategory,
        timestamp: new Date(),
      });
    }

    res.json({
      success: true,
      data: {
        response,
        confidence,
        keywords,
        suggestions: Array.from(new Set(suggestions)).slice(0, 3),
        category: usedCategory,
        updatedMemory,
      },
    });
  } catch (error) {
    logger.error('[AI Chat] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process message',
    });
  }
});

/**
 * GET /api/ai/memory
 * Retrieve user's bot memory and interaction history
 */
router.get('/memory', async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'Missing userId',
      });
    }

    logger.info(`[AI Memory] Retrieving memory for user ${userId}`);

    // Get user profile
    const userDoc = await db.collection('users').doc(userId).get();
    const userProfile = userDoc.exists ? userDoc.data() : {};

    // Get recent interactions (simplified query to avoid composite index requirement)
    const interactions = await db.collection('ai_interactions')
      .where('userId', '==', userId)
      .limit(50)
      .get();

    // Sort in memory to avoid composite index requirement
    const sortedDocs = interactions.docs.sort((a, b) => 
      (b.data().timestamp?.toDate?.() || new Date(b.data().timestamp)) - 
      (a.data().timestamp?.toDate?.() || new Date(a.data().timestamp))
    ).slice(0, 20);

    const previousQuestions = sortedDocs.map(doc => ({
      question: doc.data().userMessage,
      category: doc.data().category,
      timestamp: doc.data().timestamp,
    }));

    const memory = {
      userProfile: {
        fullName: userProfile.fullName,
        farmSize: userProfile.farmSize,
        crops: userProfile.crops,
        location: userProfile.location,
        farmingExperience: userProfile.farmingExperience,
      },
      previousQuestions,
      preferences: {
        language: 'English',
        verbosity: 'medium',
      },
    };

    res.json({
      success: true,
      data: memory,
    });
  } catch (error) {
    logger.error('[AI Memory] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve memory',
    });
  }
});

/**
 * POST /api/ai/train
 * Train ML model with new data (admin only)
 */
router.post('/train', async (req, res) => {
  try {
    const { adminToken, trainingData } = req.body;

    // Verify admin token
    if (adminToken !== process.env.ADMIN_TOKEN) {
      return res.status(403).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    if (!trainingData || trainingData.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No training data provided',
      });
    }

    logger.info('[AI Train] Starting model training with', trainingData.length, 'examples');

    const questions = trainingData.map(d => d.question);
    const answers = trainingData.map(d => d.answer);

    const history = await mlModelService.trainModel(questions, answers, 10);

    logger.info('[AI Train] Training completed');

    res.json({
      success: true,
      data: {
        message: 'Model trained successfully',
        epochs: 10,
        samplesUsed: trainingData.length,
      },
    });
  } catch (error) {
    logger.error('[AI Train] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Training failed',
    });
  }
});

/**
 * GET /api/ai/faqs
 * Get FAQ items from knowledge base
 */
router.get('/faqs', async (req, res) => {
  try {
    const faqs = knowledgeBase.map(item => ({
      question: item.question,
      answer: item.answer,
      category: item.category,
    }));

    res.json({
      success: true,
      data: faqs,
    });
  } catch (error) {
    logger.error('[AI FAQs] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve FAQs',
    });
  }
});

/**
 * GET /api/ai/status
 * Get AI service status and model readiness
 */
router.get('/status', async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        modelReady,
        timestamp: new Date(),
        version: '1.0.0',
      },
    });
  } catch (error) {
    logger.error('[AI Status] Error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get status',
    });
  }
});

export default router;

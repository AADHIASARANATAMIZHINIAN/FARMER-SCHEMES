/**
 * ML Model Service
 * TensorFlow-based ML model for farmer question answering
 * Features: Keyword extraction, regression-based relevance, predictive memory
 * 
 * @module services/mlModelService
 */

import * as tf from '@tensorflow/tfjs';
import natural from 'natural';
import path from 'path';
import { fileURLToPath } from 'url';

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Disable TensorFlow.js threading to prevent process hang
// In Node.js, we don't need parallel processing for inference
tf.backend();
tf.ENV.set('WEBGL_FORCE_F16_TEXTURES', false);

// Initialize Natural language processing
const tokenizer = new natural.WordTokenizer();
const TfIdf = natural.TfIdf;

/**
 * ML Model Service for AI Bot
 */
export class MLModelService {
  constructor() {
    this.model = null;
    this.trainingData = [];
    this.vocabulary = new Set();
    this.tfidf = new TfIdf();
    this.modelPath = `file://${path.join(__dirname, '../../models/farmer-ai-model')}`;
  }

  /**
   * Initialize the ML model
   */
  async initialize() {
    try {
      console.log('[MLModelService] Initializing model...');
      
      // For server environment, always create a fresh model
      // (File-based persistence can be added later)
      this.model = this.createModel();
      console.log('[MLModelService] Model created successfully');

      return this.model;
    } catch (error) {
      console.error('[MLModelService] Initialization error:', error);
      throw error;
    }
  }

  /**
   * Create a new neural network model using TensorFlow
   */
  createModel() {
    // Sequential model for text classification and relevance scoring
    const model = tf.sequential({
      layers: [
        // Input layer: 128-dimensional embeddings
        tf.layers.dense({
          inputShape: [128],
          units: 256,
          activation: 'relu',
          kernelRegularizer: tf.regularizers.l2({ l2: 0.01 }),
        }),
        tf.layers.dropout({ rate: 0.3 }),

        // Hidden layers
        tf.layers.dense({
          units: 128,
          activation: 'relu',
          kernelRegularizer: tf.regularizers.l2({ l2: 0.01 }),
        }),
        tf.layers.dropout({ rate: 0.2 }),

        // Output layer: sigmoid for binary relevance scoring
        tf.layers.dense({
          units: 1,
          activation: 'sigmoid',
        }),
      ],
    });

    // Compile with Adam optimizer for better convergence
    model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'binaryCrossentropy',
      metrics: ['mae', 'accuracy'],
    });

    console.log('[MLModelService] Model created successfully');
    model.summary();
    return model;
  }

  /**
   * Extract keywords from text using TF-IDF
   */
  extractKeywords(text, topN = 5) {
    try {
      const tokens = tokenizer.tokenize(text.toLowerCase());
      
      // Remove common stop words
      const stopWords = new Set([
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
        'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
        'could', 'should', 'may', 'might', 'must', 'can', 'this', 'that',
        'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they',
      ]);

      const filtered = tokens.filter(token => 
        token.length > 2 && !stopWords.has(token)
      );

      // Add to TF-IDF
      this.tfidf.addDocument(filtered);

      // Get top keywords
      const keywords = [];
      this.tfidf.tfidfs(this.tfidf.documents.length - 1, (i, measure) => {
        keywords.push({ word: filtered[i], score: measure });
      });

      return keywords
        .sort((a, b) => b.score - a.score)
        .slice(0, topN)
        .map(k => k.word);
    } catch (error) {
      console.error('[MLModelService] Keyword extraction error:', error);
      return [];
    }
  }

  /**
   * Convert text to embedding vector
   */
  async textToEmbedding(text) {
    try {
      const tokens = tokenizer.tokenize(text.toLowerCase());
      
      // Create a fixed-size embedding (128-dimensional)
      // Using simple hashing for consistent embeddings
      const embedding = new Float32Array(128).fill(0);

      for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        const hash = this.simpleHash(token);
        const idx = hash % 128;
        embedding[idx] += 1 / tokens.length; // Normalized frequency
      }

      // Normalize embedding
      const norm = Math.sqrt(
        Array.from(embedding).reduce((sum, val) => sum + val * val, 0)
      );
      
      for (let i = 0; i < embedding.length; i++) {
        embedding[i] = norm > 0 ? embedding[i] / norm : 0;
      }

      return embedding;
    } catch (error) {
      console.error('[MLModelService] Embedding error:', error);
      return new Float32Array(128).fill(0);
    }
  }

  /**
   * Simple hash function for consistent token hashing
   */
  simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Predict relevance score for a question-answer pair
   */
  async predictRelevance(question, answer) {
    try {
      return tf.tidy(() => {
        const questionEmbedding = this.textToEmbedding(question);
        const answerEmbedding = this.textToEmbedding(answer);

        // Combine embeddings with cosine similarity
        let cosineSimilarity = 0;
        for (let i = 0; i < questionEmbedding.length; i++) {
          cosineSimilarity += questionEmbedding[i] * answerEmbedding[i];
        }

        const input = tf.tensor2d([Array.from(questionEmbedding)]);
        const prediction = this.model.predict(input);
        const score = prediction.dataSync()[0];

        // Combine model prediction with cosine similarity
        const relevance = (score * 0.6 + cosineSimilarity * 0.4);
        
        input.dispose();
        prediction.dispose();

        return Math.min(Math.max(relevance, 0), 1); // Clamp between 0-1
      });
    } catch (error) {
      console.error('[MLModelService] Prediction error:', error);
      return 0.5;
    }
  }

  /**
   * Train model with new data
   */
  async trainModel(questions, answers, epochs = 10) {
    try {
      console.log('[MLModelService] Starting training...');
      
      return tf.tidy(async () => {
        const inputs = [];
        const labels = [];

        // Prepare training data
        for (let i = 0; i < questions.length; i++) {
          const embedding = this.textToEmbedding(questions[i]);
          inputs.push(Array.from(embedding));
          labels.push([1]); // Binary label (relevant)
        }

        const xs = tf.tensor2d(inputs);
        const ys = tf.tensor2d(labels);

        // Train model
        const history = await this.model.fit(xs, ys, {
          epochs,
          batchSize: 16,
          validationSplit: 0.2,
          verbose: 1,
          shuffle: true,
        });

        // Save model to IndexedDB
        await this.model.save(this.modelPath);
        console.log('[MLModelService] Model saved successfully');

        xs.dispose();
        ys.dispose();

        return history;
      });
    } catch (error) {
      console.error('[MLModelService] Training error:', error);
      throw error;
    }
  }

  /**
   * Find best matching answer from knowledge base
   */
  async findBestMatch(question, knowledgeBase) {
    try {
      let bestMatch = null;
      let bestScore = 0;

      for (const item of knowledgeBase) {
        const score = await this.predictRelevance(question, item.answer);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = { ...item, score };
        }
      }

      return bestMatch || { answer: 'I could not find a matching answer.', score: 0 };
    } catch (error) {
      console.error('[MLModelService] Matching error:', error);
      return { answer: 'Error processing your question.', score: 0 };
    }
  }

  /**
   * Generate suggestions based on user context
   */
  generateSuggestions(userProfile, previousQuestions) {
    const suggestions = [];

    // If user is new, suggest basic questions
    if (!userProfile.farmingExperience) {
      suggestions.push('What schemes are available for new farmers?');
      suggestions.push('How do I register on the platform?');
      suggestions.push('What documents do I need?');
    }

    // Based on crops grown
    if (userProfile.crops && userProfile.crops.length > 0) {
      const crop = userProfile.crops[0];
      suggestions.push(`Tell me about subsidies for ${crop}`);
      suggestions.push(`Best practices for growing ${crop}`);
    }

    // Avoid repetition - don't suggest questions already asked
    const previousQuestionTexts = previousQuestions
      .filter(q => q.sender === 'user')
      .map(q => q.text.toLowerCase());

    return suggestions.filter(s => 
      !previousQuestionTexts.some(pq => s.toLowerCase().includes(pq) || pq.includes(s.toLowerCase()))
    ).slice(0, 3);
  }

  /**
   * Dispose of model resources
   */
  dispose() {
    if (this.model) {
      this.model.dispose();
    }
  }
}

export default new MLModelService();

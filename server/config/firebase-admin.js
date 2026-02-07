/**
 * Firebase Admin SDK Configuration
 * Used for backend operations, authentication verification, and Firestore admin access
 * 
 * @module server/config/firebase-admin
 */

import admin from 'firebase-admin';
import dotenv from 'dotenv';
import { logger } from '../utils/logger.js';

dotenv.config();

// Service account credentials from environment variables
let privateKey = process.env.FIREBASE_PRIVATE_KEY;

// Handle various private key formats
if (privateKey) {
  // Replace escaped newlines with actual newlines
  privateKey = privateKey.replace(/\\n/g, '\n');
  
  // If the key doesn't start with '-----BEGIN', it might be base64 encoded
  if (!privateKey.includes('-----BEGIN')) {
    try {
      privateKey = Buffer.from(privateKey, 'base64').toString('utf8');
    } catch (e) {
      // If base64 decode fails, use as-is
      logger.warn('Could not decode private key as base64, using as-is');
    }
  }
}

const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: privateKey,
};

// Initialize Firebase Admin
try {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: serviceAccount.projectId,
  });

  logger.info('Firebase Admin SDK initialized successfully');
} catch (error) {
  logger.error('Failed to initialize Firebase Admin SDK', { error: error.message });
  throw error;
}

// Export Firebase services
export const auth = admin.auth();
export const db = admin.firestore();

// Configure Firestore settings
db.settings({
  ignoreUndefinedProperties: true,
  timestampsInSnapshots: true,
});

export default admin;

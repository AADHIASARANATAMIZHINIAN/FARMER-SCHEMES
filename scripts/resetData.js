/**
 * Clear and Reseed Data
 * Deletes old data and populates with fresh, correct data
 */

import { db } from '../server/config/firebase-admin.js';
import { seedAll } from '../server/utils/seedData.js';
import { logger } from '../server/utils/logger.js';

async function clearAndReseed() {
  try {
    logger.info('[DataReset] Starting data reset...');

    // Delete all crops
    logger.info('[DataReset] Deleting old crops...');
    const cropsRef = db.collection('crops');
    const cropDocs = await cropsRef.get();
    for (const doc of cropDocs.docs) {
      await doc.ref.delete();
    }
    logger.info(`[DataReset] Deleted ${cropDocs.docs.length} crops`);

    // Delete all schemes
    logger.info('[DataReset] Deleting old schemes...');
    const schemesRef = db.collection('schemes');
    const schemeDocs = await schemesRef.get();
    for (const doc of schemeDocs.docs) {
      await doc.ref.delete();
    }
    logger.info(`[DataReset] Deleted ${schemeDocs.docs.length} schemes`);

    // Reseed all data
    logger.info('[DataReset] Reseeding data...');
    const result = await seedAll();
    logger.info('[DataReset] ✓ Data reset complete!', result);
    
    process.exit(0);
  } catch (error) {
    logger.error('[DataReset] Error:', error);
    process.exit(1);
  }
}

clearAndReseed();

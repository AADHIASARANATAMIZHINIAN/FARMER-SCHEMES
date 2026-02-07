/**
 * Seed Data Utility
 * Populate Firestore with initial crops and schemes data
 * 
 * @module utils/seedData
 */

import { db } from '../config/firebase-admin.js';
import { logger } from './logger.js';

/**
 * Seed crops collection
 */
export async function seedCrops() {
  try {
    const cropsData = [
      {
        name: 'Rice',
        scientificName: 'Oryza sativa',
        category: 'cereals',
        season: 'Kharif',
        duration: '120-150 days',
        waterRequirement: 'High',
        soilType: 'Clay loam to silty clay',
        temperature: '20-30°C',
        description: 'Primary staple crop, requires flooded conditions',
        yieldPerHectare: '40-60 quintals',
        profitability: 'High',
        pesticides: ['Stem borer', 'Leaf folder', 'Rice blast'],
        fertilizers: ['NPK 16:16:16', 'Urea', 'DAP'],
      },
      {
        name: 'Wheat',
        scientificName: 'Triticum aestivum',
        category: 'cereals',
        season: 'Rabi',
        duration: '120-140 days',
        waterRequirement: 'Moderate',
        soilType: 'Well-drained loamy to clayey loam',
        temperature: '15-25°C',
        description: 'Winter crop, important for food security',
        yieldPerHectare: '35-50 quintals',
        profitability: 'High',
        pesticides: ['Armyworm', 'Aphids', 'Rust'],
        fertilizers: ['NPK 20:20:0', 'Urea', 'Zinc'],
      },
      {
        name: 'Sugarcane',
        scientificName: 'Saccharum officinarum',
        category: 'oilseeds',
        season: 'All seasons',
        duration: '10-14 months',
        waterRequirement: 'High',
        soilType: 'Deep fertile loamy soil',
        temperature: '21-27°C',
        description: 'Cash crop with high economic value',
        yieldPerHectare: '60-80 tonnes',
        profitability: 'Very High',
        pesticides: ['Stem borer', 'Scale insect'],
        fertilizers: ['NPK 0:52:34', 'Urea', 'Potash'],
      },
      {
        name: 'Cotton',
        scientificName: 'Gossypium hirsutum',
        category: 'oilseeds',
        season: 'Kharif',
        duration: '180-210 days',
        waterRequirement: 'Moderate',
        soilType: 'Well-drained black soil',
        temperature: '21-30°C',
        description: 'Cash crop, requires good drainage',
        yieldPerHectare: '15-25 quintals',
        profitability: 'High',
        pesticides: ['Bollworm', 'Jassid', 'Mites'],
        fertilizers: ['NPK 20:10:10', 'Urea', 'Boron'],
      },
      {
        name: 'Maize',
        scientificName: 'Zea mays',
        category: 'cereals',
        season: 'Kharif',
        duration: '100-120 days',
        waterRequirement: 'Moderate',
        soilType: 'Well-drained fertile soil',
        temperature: '21-27°C',
        description: 'Versatile crop for food and fodder',
        yieldPerHectare: '40-50 quintals',
        profitability: 'Medium',
        pesticides: ['Stem borer', 'Armyworm', 'Leaf spot'],
        fertilizers: ['NPK 25:0:0', 'Urea', 'DAP'],
      },
      {
        name: 'Lentil',
        scientificName: 'Lens culinaris',
        category: 'pulses',
        season: 'Rabi',
        duration: '90-110 days',
        waterRequirement: 'Low',
        soilType: 'Well-drained fertile soil',
        temperature: '15-25°C',
        description: 'Protein-rich crop, improves soil fertility',
        yieldPerHectare: '15-20 quintals',
        profitability: 'Medium',
        pesticides: ['Pod borer', 'Rust'],
        fertilizers: ['NPK 0:46:0', 'SSP'],
      },
      {
        name: 'Groundnut',
        scientificName: 'Arachis hypogaea',
        category: 'oilseeds',
        season: 'Kharif',
        duration: '120-150 days',
        waterRequirement: 'Low to Moderate',
        soilType: 'Sandy loam to loamy soil',
        temperature: '20-30°C',
        description: 'Oil crop with good market demand',
        yieldPerHectare: '20-30 quintals',
        profitability: 'Medium-High',
        pesticides: ['Leaf spot', 'Rust', 'Thrips'],
        fertilizers: ['NPK 20:40:40', 'Gypsum'],
      },
      {
        name: 'Chili',
        scientificName: 'Capsicum annuum',
        category: 'vegetables',
        season: 'All seasons',
        duration: '120-180 days',
        waterRequirement: 'Moderate',
        soilType: 'Well-drained fertile soil',
        temperature: '20-30°C',
        description: 'Spice crop with high value addition',
        yieldPerHectare: '15-25 quintals',
        profitability: 'Very High',
        pesticides: ['Fruit rot', 'Leaf spot', 'Mites'],
        fertilizers: ['NPK 6:12:12', 'Zinc', 'Boron'],
      },
    ];

    logger.info('[Seed Data] Starting to seed crops collection...');
    
    for (const crop of cropsData) {
      await db.collection('crops').add({
        ...crop,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    logger.info(`[Seed Data] ✓ Successfully seeded ${cropsData.length} crops`);
    return { success: true, count: cropsData.length };
  } catch (error) {
    logger.error('[Seed Data] Error seeding crops:', error);
    throw error;
  }
}

/**
 * Seed schemes collection
 */
export async function seedSchemes() {
  try {
    const schemesData = [
      {
        title: 'PM KISAN',
        fullName: 'Pradhan Mantri Kisan Samman Nidhi',
        shortDescription: 'Direct income support scheme for all farmers',
        description: 'Direct income support scheme providing financial aid to farmers',
        benefits: '₹6,000 per year in 3 installments',
        schemeType: 'subsidy',
        category: 'Income Support',
        department: 'Ministry of Agriculture',
        state: 'All India',
        eligibility: {
          minLandSize: 0,
          maxLandSize: 100,
          kycRequired: true,
          minAge: 18,
        },
        applicationProcess: ['Register on pmkisan.gov.in', 'Provide land documents', 'Aadhar verification', 'Bank account linking'],
        documents: ['Land ownership proof', 'Bank account details', 'Aadhar card'],
        status: 'active',
      },
      {
        title: 'PMFBY',
        fullName: 'Pradhan Mantri Fasal Bima Yojana',
        shortDescription: 'Comprehensive crop insurance coverage',
        description: 'Crop insurance scheme to protect farmers from crop failures',
        benefits: 'Full crop loss insurance coverage',
        schemeType: 'insurance',
        category: 'Insurance',
        department: 'Ministry of Agriculture',
        state: 'All India',
        eligibility: {
          minLandSize: 0.1,
          maxLandSize: 100,
          kycRequired: true,
          cropNotified: true,
        },
        applicationProcess: ['Contact local bank', 'Submit crop details', 'Pay premium', 'Get policy document'],
        documents: ['Land documents', 'Crop details', 'Bank account', 'ID proof'],
        status: 'active',
      },
      {
        title: 'KUSUM',
        fullName: 'Kisan Urja Suraksha Evam Utthaan Mahabhiyaan',
        shortDescription: 'Free/subsidized solar water pumps',
        description: 'Scheme to provide solar water pumps and renewable energy solutions',
        benefits: 'Up to 90% subsidy on solar pump installation',
        schemeType: 'subsidy',
        category: 'Renewable Energy',
        department: 'Ministry of New & Renewable Energy',
        state: 'All India',
        eligibility: {
          minLandSize: 0.5,
          maxLandSize: 100,
          kycRequired: true,
        },
        applicationProcess: ['Contact state nodal agency', 'Submit land documents', 'Technical inspection', 'Installation and payment'],
        documents: ['Land documents', 'Income certificate', 'Bank details', 'Recent photo'],
        status: 'active',
      },
      {
        title: 'Soil Health Card',
        fullName: 'Soil Health Card Scheme',
        shortDescription: 'Free soil testing and recommendations',
        description: 'Free soil testing with nutrient status and fertilizer recommendations',
        benefits: 'Free soil test and customized fertilizer guidance',
        schemeType: 'training',
        category: 'Agricultural Support',
        department: 'Ministry of Agriculture',
        state: 'All India',
        eligibility: {
          minLandSize: 0.1,
          kycRequired: false,
        },
        applicationProcess: ['Contact soil testing laboratory', 'Submit soil samples', 'Receive test report', 'Get recommendations'],
        documents: ['Farmer details', 'Land location details'],
        status: 'active',
      },
      {
        title: 'PMMY',
        fullName: 'Pradhan Mantri Mudra Yojana',
        shortDescription: 'Collateral-free loans up to 10 lakhs',
        description: 'Collateral-free loan facility for business and farming activities',
        benefits: 'Loan up to ₹10 lakhs without collateral at competitive rates',
        schemeType: 'loan',
        category: 'Credit Support',
        department: 'Ministry of Finance',
        state: 'All India',
        eligibility: {
          minAge: 18,
          kycRequired: true,
          businessPlan: true,
        },
        applicationProcess: ['Visit nominated bank', 'Submit business plan', 'Credit assessment', 'Loan disbursement'],
        documents: ['Business plan', 'ID proof', 'Bank documents', 'Aadhar'],
        status: 'active',
      },
      {
        title: 'AIBP',
        fullName: 'Accelerated Irrigation Benefit Program',
        shortDescription: '40-60% subsidy on irrigation infrastructure',
        description: 'Subsidy for development of irrigation infrastructure',
        benefits: '40-60% subsidy on irrigation projects like drip and sprinkler',
        schemeType: 'subsidy',
        category: 'Infrastructure',
        department: 'Ministry of Water Resources',
        state: 'All India',
        eligibility: {
          minLandSize: 0.5,
          kycRequired: true,
        },
        applicationProcess: ['Apply at district office', 'Submit project plan', 'Technical approval', 'Subsidy disbursement'],
        documents: ['Land documents', 'Project proposal', 'Engineer certificate'],
        status: 'active',
      },
      {
        title: 'E-NAM',
        fullName: 'e-National Agriculture Market',
        shortDescription: 'Online platform for agricultural commodity trading',
        description: 'Digital marketplace connecting farmers directly with buyers',
        benefits: 'Direct market access, better prices, reduced middlemen',
        schemeType: 'training',
        category: 'Market Support',
        department: 'Ministry of Agriculture',
        state: 'All India',
        eligibility: {
          kycRequired: true,
          hasProduceProduce: true,
        },
        applicationProcess: ['Register on enam.gov.in', 'Post produce listing', 'Connect with buyers', 'Execute trades'],
        documents: ['Farm registration', 'Identity proof', 'Bank account'],
        status: 'active',
      },
      {
        title: 'ATMA',
        fullName: 'Agricultural Technology Management Agency',
        shortDescription: 'Free technical training and advisory services',
        description: 'Extension agency providing free agricultural training and advisory',
        benefits: 'Free training programs, farmer demonstrations, crop advisory',
        schemeType: 'training',
        category: 'Training & Extension',
        department: 'State Agricultural Department',
        state: 'All India',
        eligibility: {
          kycRequired: false,
        },
        applicationProcess: ['Contact local ATMA office', 'Enroll in training', 'Attend sessions', 'Get certification'],
        documents: ['Farmer registration', 'Contact details'],
        status: 'active',
      },
    ];

    logger.info('[Seed Data] Starting to seed schemes collection...');
    
    for (const scheme of schemesData) {
      await db.collection('schemes').add({
        ...scheme,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    logger.info(`[Seed Data] ✓ Successfully seeded ${schemesData.length} schemes`);
    return { success: true, count: schemesData.length };
  } catch (error) {
    logger.error('[Seed Data] Error seeding schemes:', error);
    throw error;
  }
}

/**
 * Seed all data
 */
export async function seedAll() {
  try {
    const cropsResult = await seedCrops();
    const schemesResult = await seedSchemes();

    logger.info('[Seed Data] ✓ All seed data loaded successfully');
    return {
      success: true,
      crops: cropsResult.count,
      schemes: schemesResult.count,
    };
  } catch (error) {
    logger.error('[Seed Data] Error seeding data:', error);
    throw error;
  }
}

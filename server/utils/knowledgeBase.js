/**
 * Knowledge Base Service
 * Centralized knowledge base for farmer questions and answers
 * 
 * @module services/knowledgeBase
 */

export const knowledgeBase = [
  // Scheme-related
  {
    category: 'schemes',
    keywords: ['scheme', 'subsidy', 'grant', 'government aid', 'agricultural support'],
    question: 'What government schemes are available?',
    answer: 'We have multiple government schemes available including Pradhan Mantri Kisan Samman Nidhi (PM-KISAN), Soil Health Card Scheme, Crop Insurance Scheme, and many state-specific schemes. Visit the Schemes section to explore all available options.',
    relatedSchemes: [],
  },
  {
    category: 'schemes',
    keywords: ['eligibility', 'qualify', 'requirements', 'conditions'],
    question: 'Am I eligible for a particular scheme?',
    answer: 'Eligibility depends on factors like farm size, crop type, income level, and state. Use the Scheme Search feature to find schemes matching your profile, or select a specific scheme to see detailed eligibility criteria.',
    relatedSchemes: [],
  },
  {
    category: 'schemes',
    keywords: ['apply', 'application', 'submit', 'register'],
    question: 'How do I apply for a scheme?',
    answer: 'To apply for a scheme: 1) Browse schemes in the Schemes section, 2) Click on a scheme to see details, 3) Click "Apply Now", 4) Fill the application form, 5) Upload required documents, 6) Submit. You can track your application status in the Applications section.',
    relatedSchemes: [],
  },

  // Document-related
  {
    category: 'documents',
    keywords: ['documents', 'papers', 'proof', 'certificate', 'aadhar', 'land records'],
    question: 'What documents do I need for applications?',
    answer: 'Common required documents include: Aadhar Card, PAN, Land ownership proof, Crop Insurance document (if applicable), Bank account details, and recent photographs. Specific schemes may require additional documents - check the scheme details page.',
    relatedSchemes: [],
  },
  {
    category: 'documents',
    keywords: ['upload', 'file', 'document upload', 'submit documents'],
    question: 'How do I upload documents?',
    answer: 'In the application form, you\'ll find document upload sections for each required document. Click "Upload" for each document type, select the file from your device, and verify it shows correctly before submitting the application.',
    relatedSchemes: [],
  },

  // Crop-related
  {
    category: 'crops',
    keywords: ['crop', 'cultivation', 'farming', 'agriculture', 'produce'],
    question: 'How do I find information about crops?',
    answer: 'Visit the Crops section to search for information on various crops including cultivation techniques, best practices, seasonal information, and market data. You can also check which schemes are available for specific crops.',
    relatedSchemes: [],
  },
  {
    category: 'crops',
    keywords: ['subsidy', 'crop subsidy', 'incentive', 'crop support', 'financial aid'],
    question: 'Are there subsidies available for specific crops?',
    answer: 'Yes, many schemes provide subsidies for specific crops. Use the Crop Search feature to find your crop, then view associated schemes and subsidies. Each scheme details the crops it covers and subsidy amounts.',
    relatedSchemes: [],
  },

  // Application status
  {
    category: 'applications',
    keywords: ['status', 'application status', 'tracking', 'progress', 'update'],
    question: 'How do I track my application status?',
    answer: 'Go to the Applications section to view all your submitted applications. Each application shows its current status (submitted, under review, approved, rejected) and important dates. You\'ll also receive notifications for any status updates.',
    relatedSchemes: [],
  },
  {
    category: 'applications',
    keywords: ['rejected', 'rejection', 'denied', 'approval failure'],
    question: 'What should I do if my application is rejected?',
    answer: 'If rejected, you\'ll see the rejection reason in the application details. Review the reason, correct any issues, and reapply if eligible. You can also contact support for clarification or help with the reapplication process.',
    relatedSchemes: [],
  },

  // Technical support
  {
    category: 'support',
    keywords: ['problem', 'issue', 'error', 'technical', 'help', 'support'],
    question: 'I\'m facing a technical problem. What should I do?',
    answer: 'First, try refreshing the page or logging out and back in. Clear your browser cache if needed. If the problem persists, contact our support team with details about the issue and screenshots if possible.',
    relatedSchemes: [],
  },
  {
    category: 'support',
    keywords: ['forgot password', 'login', 'account', 'authentication'],
    question: 'How do I reset my password?',
    answer: 'On the login page, click "Forgot Password". Enter your registered email address, and you\'ll receive instructions to reset your password. Follow the link in the email to create a new password.',
    relatedSchemes: [],
  },

  // Account-related
  {
    category: 'account',
    keywords: ['profile', 'account', 'details', 'information', 'update'],
    question: 'How do I update my profile information?',
    answer: 'Click on your profile icon (top right) and select "Profile" to view and edit your details. You can update personal information, contact details, farm information, and banking details. Changes are saved automatically.',
    relatedSchemes: [],
  },

  // General
  {
    category: 'general',
    keywords: ['start', 'begin', 'introduction', 'welcome', 'help'],
    question: 'How do I get started on this platform?',
    answer: 'Welcome! Here\'s how to get started: 1) Register an account, 2) Complete your profile with farm details, 3) Explore the Schemes section to find suitable opportunities, 4) Apply for schemes matching your eligibility, 5) Track your applications. Feel free to ask me any questions!',
    relatedSchemes: [],
  },
];

/**
 * Get FAQ entries
 */
export function getFAQs() {
  return knowledgeBase.map(item => ({
    question: item.question,
    answer: item.answer,
    category: item.category,
  }));
}

/**
 * Search knowledge base by keywords
 */
export function searchKnowledgeBase(keywords) {
  const results = [];

  for (const item of knowledgeBase) {
    const matchScore = keywords.filter(kw =>
      item.keywords.some(itemKw => itemKw.includes(kw) || kw.includes(itemKw))
    ).length;

    if (matchScore > 0) {
      results.push({
        ...item,
        relevanceScore: matchScore / keywords.length,
      });
    }
  }

  return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
}

/**
 * Get random knowledge base items for suggestions
 */
export function getRandomSuggestions(count = 3) {
  const shuffled = [...knowledgeBase].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).map(item => item.question);
}

export default {
  knowledgeBase,
  getFAQs,
  searchKnowledgeBase,
  getRandomSuggestions,
};

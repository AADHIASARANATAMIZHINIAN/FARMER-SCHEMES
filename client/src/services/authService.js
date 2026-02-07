/**
 * Authentication Service
 * Handles all authentication-related operations using Firebase Auth
 * Logs all authentication actions for security auditing
 * 
 * @module client/services/authService
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

/**
 * Register a new farmer user
 * @param {Object} userData - User registration data
 * @param {string} userData.email - User email
 * @param {string} userData.password - User password
 * @param {string} userData.fullName - User full name
 * @param {string} userData.phoneNumber - User phone number
 * @param {string} userData.location - User location/village
 * @param {number} userData.landSize - Land size in acres
 * @returns {Promise<Object>} User data and authentication result
 */
export const registerFarmer = async (userData) => {
  const { email, password, fullName, phoneNumber, location, landSize } = userData;

  try {
    console.log('[AUTH] Starting farmer registration:', email);

    // Create authentication user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    console.log('[AUTH] User created:', user.uid);

    // Update user profile with display name
    await updateProfile(user, {
      displayName: fullName,
    });
    console.log('[AUTH] Profile updated');

    // Create farmer profile in Firestore
    const farmerProfile = {
      uid: user.uid,
      email: user.email,
      fullName,
      phoneNumber,
      location,
      landSize: parseFloat(landSize),
      role: 'farmer',
      isVerified: false,
      kycStatus: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLogin: serverTimestamp(),
    };

    await setDoc(doc(db, 'farmers', user.uid), farmerProfile);
    console.log('[AUTH] Farmer profile created in Firestore');

    console.log('[AUTH] Farmer registered successfully:', user.uid);

    return {
      success: true,
      user: {
        uid: user.uid,
        email: user.email,
        displayName: fullName,
        ...farmerProfile,
      },
    };
  } catch (error) {
    console.error('[AUTH] Registration failed:', error);
    const errorMessage = getAuthErrorMessage(error.code || 'unknown');
    console.error('[AUTH] Error message:', errorMessage);
    throw new Error(errorMessage);
  }
};

/**
 * Sign in existing farmer user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} User data and authentication result
 */
export const loginFarmer = async (email, password) => {
  try {
    console.log('[AUTH] Starting farmer login:', email);

    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update last login timestamp
    // Update last login timestamp
    try {
      await setDoc(
        doc(db, 'farmers', user.uid),
        { lastLogin: serverTimestamp() },
        { merge: true }
      );
    } catch (error) {
      console.warn('[AUTH] Could not update last login:', error.message);
      // Continue even if we can't update - user might not have completed registration
    }

    // Try to fetch farmer profile
    let farmerData = null;
    try {
      const farmerDoc = await getDoc(doc(db, 'farmers', user.uid));
      if (farmerDoc.exists()) {
        farmerData = farmerDoc.data();
      }
    } catch (error) {
      console.warn('[AUTH] Could not fetch farmer profile:', error.message);
      // Continue even if we can't read the profile
    }

    console.log('[AUTH] Farmer logged in successfully:', user.uid);

    return {
      success: true,
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        ...(farmerData || {}),
      },
    };
  } catch (error) {
    console.error('[AUTH] Login failed:', error.message);
    throw new Error(getAuthErrorMessage(error.code));
  }
};

/**
 * Sign out current user
 * @returns {Promise<void>}
 */
export const logoutFarmer = async () => {
  try {
    console.log('[AUTH] Logging out user');
    await signOut(auth);
    console.log('[AUTH] User logged out successfully');
  } catch (error) {
    console.error('[AUTH] Logout failed:', error.message);
    throw new Error('Failed to logout. Please try again.');
  }
};

/**
 * Send password reset email
 * @param {string} email - User email
 * @returns {Promise<void>}
 */
export const resetPassword = async (email) => {
  try {
    console.log('[AUTH] Sending password reset email to:', email);
    await sendPasswordResetEmail(auth, email);
    console.log('[AUTH] Password reset email sent successfully');
  } catch (error) {
    console.error('[AUTH] Password reset failed:', error.message);
    throw new Error(getAuthErrorMessage(error.code));
  }
};

/**
 * Get current authenticated user
 * @returns {Promise<Object|null>} Current user or null
 */
export const getCurrentUser = () => {
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        unsubscribe();
        if (user) {
          try {
            let farmerData = null;
            try {
              const farmerDoc = await getDoc(doc(db, 'farmers', user.uid));
              if (farmerDoc.exists()) {
                farmerData = farmerDoc.data();
              }
            } catch (firestoreError) {
              console.warn('[AUTH] Could not fetch farmer profile:', firestoreError.message);
              // Continue - farmer might not have completed registration yet
            }

            resolve({
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              ...(farmerData || {}),
            });
          } catch (error) {
            console.error('[AUTH] Unexpected error in getCurrentUser:', error);
            reject(error);
          }
        } else {
          resolve(null);
        }
      },
      reject
    );
  });
};

/**
 * Subscribe to authentication state changes
 * @param {Function} callback - Callback function to handle auth state changes
 * @returns {Function} Unsubscribe function
 */
export const subscribeToAuthChanges = (callback) => {
  return onAuthStateChanged(auth, callback);
};

/**
 * Convert Firebase auth error codes to user-friendly messages
 * @param {string} errorCode - Firebase error code
 * @returns {string} User-friendly error message
 */
const getAuthErrorMessage = (errorCode) => {
  const errorMessages = {
    'auth/email-already-in-use': 'This email is already registered. Please login instead.',
    'auth/invalid-email': 'Invalid email address format.',
    'auth/weak-password': 'Password should be at least 6 characters long.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
    'auth/network-request-failed': 'Network error. Please check your internet connection.',
    'auth/user-disabled': 'This account has been disabled. Please contact support.',
    'permission-denied': 'Permission denied. Please check Firestore rules.',
    'failed-precondition': 'Operation failed. Please try again.',
  };

  const message = errorMessages[errorCode];
  if (message) {
    return message;
  }
  
  // For errors with full error code
  if (errorCode && typeof errorCode === 'string') {
    if (errorCode.includes('permission-denied')) {
      return 'Permission denied. Please check Firestore rules.';
    }
    if (errorCode.includes('PERMISSION_DENIED')) {
      return 'Permission denied. Please check Firestore rules.';
    }
  }
  
  return 'An unexpected error occurred. Please try again.';
};

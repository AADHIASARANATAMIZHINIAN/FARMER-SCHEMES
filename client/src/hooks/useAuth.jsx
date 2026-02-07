/**
 * useAuth Hook
 * Custom React hook for authentication state management
 * 
 * @module hooks/useAuth
 */

import { useState, useEffect, createContext, useContext } from 'react';
import { subscribeToAuthChanges, getCurrentUser } from '../services/authService';

// Create Auth Context
const AuthContext = createContext(null);

/**
 * AuthProvider - Provides authentication context to children
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('[AuthProvider] Initializing auth listener');

    // Subscribe to auth state changes
    const unsubscribe = subscribeToAuthChanges(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userData = await getCurrentUser();
          setUser(userData);
          console.log('[AuthProvider] User authenticated:', userData?.email);
        } catch (error) {
          console.error('[AuthProvider] Error loading user data:', error);
          setUser(null);
        }
      } else {
        setUser(null);
        console.log('[AuthProvider] User not authenticated');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * useAuth - Hook to access auth context
 * @returns {Object} { user, loading }
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

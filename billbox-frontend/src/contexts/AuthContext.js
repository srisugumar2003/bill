import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  // Mock user for no-authentication mode
  const [user] = useState({
    id: 'demo-user',
    name: 'Demo User',
    email: 'demo@billbox.com',
    createdAt: new Date()
  });
  const [loading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (email, password) => {
    // Mock login - always successful
    console.log('Mock login - no authentication required');
    return { success: true };
  };

  const register = async (name, email, password) => {
    // Mock registration - always successful
    console.log('Mock registration - no authentication required');
    return { success: true };
  };

  const logout = async () => {
    // Mock logout - no action needed
    console.log('Mock logout - no authentication required');
  };

  const updateProfile = async (profileData) => {
    // Mock profile update - always successful
    console.log('Mock profile update - no authentication required');
    return { success: true };
  };

  const changePassword = async (currentPassword, newPassword) => {
    // Mock password change - always successful
    console.log('Mock password change - no authentication required');
    return { success: true };
  };

  const clearError = () => {
    setError(null);
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    clearError,
    isAuthenticated: true // Always authenticated in no-login mode
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

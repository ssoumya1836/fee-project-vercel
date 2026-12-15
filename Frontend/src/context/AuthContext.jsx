import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { api } from '../services/api';
import { signUp, signOut, getProfile } from '../services/supabaseApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(async () => {
        try {
          if (session?.user) {
            const profile = await getProfile(session.user.id);
            setUser({
              ...profile,
              name: profile?.full_name || session.user.user_metadata?.full_name || '',
              rollNo: profile?.roll_no || session.user.user_metadata?.roll_no || '',
              year: profile?.academic_year || session.user.user_metadata?.academic_year || '',
              isUniversityMember: Boolean(profile?.is_university_member),
            });
          } else {
            setUser(null);
          }
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      }, 0);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const isAuthenticated = Boolean(user);
  const isUniversityMember = Boolean(
    user?.is_university_member ?? user?.isUniversityMember
  );

  // Accepts login(email, password) or login({ identifier | email, password }).
  // Roll numbers are resolved to an email by api.login.
  const login = async (credentialsOrEmail = {}, maybePassword = '') => {
    const isString = typeof credentialsOrEmail === 'string';
    const identifier = isString
      ? credentialsOrEmail
      : credentialsOrEmail.identifier || credentialsOrEmail.email || '';
    const password = isString ? maybePassword : credentialsOrEmail.password || '';

    const loggedIn = await api.login(identifier.trim(), password);
    const profile = await getProfile(loggedIn.id).catch(() => null);
    const merged = profile
      ? {
          ...profile,
          name: profile.full_name || loggedIn.name || '',
          rollNo: profile.roll_no || loggedIn.rollNo || '',
          year: profile.academic_year || loggedIn.year || '',
          isUniversityMember: Boolean(profile.is_university_member),
        }
      : loggedIn;
    setUser(merged);
    return merged;
  };

  const register = async (accountData = {}) => {
    const profileMetadata = {
      full_name: accountData.name || accountData.full_name || '',
      roll_no: accountData.rollNo || accountData.roll_no || '',
      department: accountData.department || '',
      academic_year: accountData.year || accountData.academic_year || '',
    };
    return signUp(accountData.email, accountData.password, profileMetadata);
  };

  const demoLogin = async () => {
    throw new Error('Demo login is disabled with Supabase auth; please sign in with an account.');
  };

  const verifyUniversityCredentials = async (rollOrEmail, password) => {
    return login({ identifier: rollOrEmail, password });
  };

  const logout = async () => {
    await signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isUniversityMember,
        login,
        register,
        demoLogin,
        verifyUniversityCredentials,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
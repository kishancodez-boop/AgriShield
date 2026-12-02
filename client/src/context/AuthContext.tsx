import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  FarmerProfile,
  LoginFarmerPayload,
  RegisterFarmerPayload,
} from '../types/auth';
import {
  fetchCurrentFarmerApi,
  loginFarmerApi,
  logoutFarmerApi,
  registerFarmerApi,
} from '../services/authApi';
import {
  AUTH_UNAUTHORIZED_EVENT,
  clearStoredAuthToken,
  getStoredAuthToken,
  setStoredAuthToken,
} from '../services/authStorage';

interface AuthContextValue {
  farmer: FarmerProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginFarmerPayload) => Promise<FarmerProfile>;
  register: (payload: RegisterFarmerPayload) => Promise<FarmerProfile>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [farmer, setFarmer] = useState<FarmerProfile | null>(null);
  const [token, setToken] = useState<string | null>(() => getStoredAuthToken());
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getStoredAuthToken()));

  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredAuthToken();
      setToken(null);
      setFarmer(null);
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, []);

  useEffect(() => {
    const existingToken = getStoredAuthToken();
    if (!existingToken) {
      setIsLoading(false);
      return;
    }

    let isCancelled = false;
    setIsLoading(true);

    fetchCurrentFarmerApi()
      .then((profile) => {
        if (!isCancelled) {
          setFarmer(profile);
          setToken(existingToken);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          clearStoredAuthToken();
          setToken(null);
          setFarmer(null);
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  const login = useCallback(async (payload: LoginFarmerPayload) => {
    const session = await loginFarmerApi(payload);
    setStoredAuthToken(session.token);
    setToken(session.token);
    setFarmer(session.farmer);
    return session.farmer;
  }, []);

  const register = useCallback(async (payload: RegisterFarmerPayload) => {
    const session = await registerFarmerApi(payload);
    setStoredAuthToken(session.token);
    setToken(session.token);
    setFarmer(session.farmer);
    return session.farmer;
  }, []);

  const logout = useCallback(async () => {
    await logoutFarmerApi();
    clearStoredAuthToken();
    setToken(null);
    setFarmer(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        farmer,
        token,
        isAuthenticated: Boolean(farmer && token),
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
};

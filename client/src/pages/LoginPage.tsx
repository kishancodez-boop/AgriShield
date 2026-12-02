import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginErrors {
  email?: string;
  password?: string;
}

export const LoginPage: React.FC = () => {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = (): boolean => {
    const errors: LoginErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (password === '') {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        email: email.trim(),
        password,
      });
      const redirectTo =
        (location.state as { from?: { pathname?: string } } | null)?.from
          ?.pathname || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to log in right now. Please check your credentials.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F2] min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl border border-[#1B4D3E]/12 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF8F2] border border-[#6B8E76]/35 text-xs font-semibold text-[#1B4D3E]">
              <Shield className="w-3.5 h-3.5" />
              Farmer Account Sign In
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#192A24]">
              Welcome Back to AgriShield
            </h1>
            <p className="text-sm text-[#192A24]/70">
              Sign in to access your saved soil test reports, past advisories, and personal dashboard.
            </p>
          </div>

          {submitError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2.5 text-sm text-red-900"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-[#192A24] mb-1.5"
              >
                Email Address <span className="text-red-600">*</span>
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                placeholder="farmer@example.com"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#192A24] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                  fieldErrors.email ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-[#192A24] mb-1.5"
              >
                Password <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  placeholder="Enter your password"
                  className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm text-[#192A24] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                    fieldErrors.password ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-2.5 flex items-center text-[#192A24]/60 hover:text-[#1B4D3E]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B4D3E] hover:bg-[#153d31] text-white py-2.5 px-4 text-sm font-semibold transition-colors disabled:opacity-60 mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Log In
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 space-y-2 text-sm text-center text-[#192A24]/75">
            <p>
              New to AgriShield?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#1B4D3E] hover:underline"
              >
                Create a farmer account
              </Link>
            </p>
            <p className="text-xs text-[#192A24]/60">
              Guest access remains open on{' '}
              <Link to="/soil-test" className="text-[#1B4D3E] font-medium underline">
                Soil Test
              </Link>{' '}
              and{' '}
              <Link to="/advisory" className="text-[#1B4D3E] font-medium underline">
                Get Advisory
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

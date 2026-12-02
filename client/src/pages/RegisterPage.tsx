import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Sprout,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export const RegisterPage: React.FC = () => {
  const { register, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = (): boolean => {
    const errors: RegisterErrors = {};

    if (name.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.';
    } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      errors.password = 'Password must include at least one letter and one number.';
    }

    if (confirmPassword !== password || confirmPassword === '') {
      errors.confirmPassword = 'Passwords do not match.';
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
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        phone: phone.trim() || undefined,
        location: location.trim() || undefined,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to complete registration right now.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F2] min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg mx-auto">
        <div className="bg-white rounded-2xl border border-[#1B4D3E]/12 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF8F2] border border-[#6B8E76]/35 text-xs font-semibold text-[#1B4D3E]">
              <Sprout className="w-3.5 h-3.5" />
              Farmer Account Registration
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#192A24]">
              Create Your AgriShield Account
            </h1>
            <p className="text-sm text-[#192A24]/70">
              Save your soil test reports and crop advisories securely in your personal dashboard.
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
                htmlFor="reg-name"
                className="block text-sm font-semibold text-[#192A24] mb-1.5"
              >
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                placeholder="Enter your full name"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#192A24] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                  fieldErrors.name ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-semibold text-[#192A24] mb-1.5"
              >
                Email Address <span className="text-red-600">*</span>
              </label>
              <input
                id="reg-email"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="reg-phone"
                  className="block text-sm font-semibold text-[#192A24] mb-1.5"
                >
                  Phone (Optional)
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g., 9876543210"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#192A24] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-location"
                  className="block text-sm font-semibold text-[#192A24] mb-1.5"
                >
                  Village / District (Optional)
                </label>
                <input
                  id="reg-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Mandya, Karnataka"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#192A24] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-semibold text-[#192A24] mb-1.5"
              >
                Password <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  placeholder="Minimum 8 characters"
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
              <p className="mt-1 text-xs text-[#192A24]/65">
                Use at least 8 characters including letters and numbers.
              </p>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-confirm-password"
                className="block text-sm font-semibold text-[#192A24] mb-1.5"
              >
                Confirm Password <span className="text-red-600">*</span>
              </label>
              <input
                id="reg-confirm-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      confirmPassword: undefined,
                    }));
                  }
                }}
                placeholder="Re-enter your password"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#192A24] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E] ${
                  fieldErrors.confirmPassword ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {fieldErrors.confirmPassword}
                </p>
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
                  Creating Account...
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Create Farmer Account
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 space-y-2 text-sm text-center text-[#192A24]/75">
            <p>
              Already registered?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#1B4D3E] hover:underline"
              >
                Log in here
              </Link>
            </p>
            <p className="text-xs text-[#192A24]/60">
              Prefer not to create an account? You can still submit soil tests and generate advisories directly on{' '}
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

export default RegisterPage;

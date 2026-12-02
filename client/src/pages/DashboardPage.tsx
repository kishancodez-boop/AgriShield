import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  ClipboardList,
  Clock,
  ExternalLink,
  FlaskConical,
  Loader2,
  LogOut,
  MapPin,
  Phone,
  Plus,
  ScanSearch,
  Sprout,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchFarmerDashboardApi } from '../services/authApi';
import { FarmerDashboardData } from '../types/auth';

const formatDate = (value: string | null | undefined): string => {
  if (!value) return 'No activity yet';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const DashboardPage: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState<FarmerDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchFarmerDashboardApi();
      setDashboard(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your farmer dashboard.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  if (isLoading) {
    return (
      <div className="bg-[#FAF8F2] min-h-[70vh] flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="w-8 h-8 animate-spin text-[#1B4D3E]" />
        <p className="text-sm font-medium text-[#192A24]/75">
          Loading your soil tests and advisories...
        </p>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="bg-[#FAF8F2] min-h-[70vh] py-14 px-4">
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-red-200 p-6 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-red-600 mx-auto" />
          <h1 className="text-xl font-bold text-[#192A24]">
            Could Not Load Dashboard
          </h1>
          <p className="text-sm text-[#192A24]/75">
            {error || 'Dashboard data is unavailable right now.'}
          </p>
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="inline-flex items-center justify-center rounded-xl bg-[#1B4D3E] hover:bg-[#153d31] text-white px-5 py-2.5 text-sm font-semibold transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const {
    farmer,
    stats,
    recentSoilTests,
    recentAdvisories,
    recentImageAnalyses = [],
  } = dashboard;

  return (
    <div className="bg-[#FAF8F2] min-h-screen pb-20">
      {/* Welcome Banner */}
      <section className="bg-[#1B4D3E] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-100 text-xs font-semibold uppercase tracking-wider">
              <User className="w-3.5 h-3.5" />
              Personal Farmer Dashboard
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Welcome, {farmer.name}
            </h1>
            <p className="text-emerald-100/90 text-sm sm:text-base max-w-2xl">
              Review your saved laboratory soil test reports, revisit past IPM crop advisories, or start a new field assessment.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-emerald-100/85 pt-1">
              <span>{farmer.email}</span>
              {farmer.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  {farmer.phone}
                </span>
              )}
              {farmer.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {farmer.location}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Joined {formatDate(farmer.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/soil-test"
              className="inline-flex items-center gap-2 rounded-xl bg-white text-[#1B4D3E] hover:bg-emerald-50 px-4 py-2.5 text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Soil Test
            </Link>
            <Link
              to="/advisory"
              className="inline-flex items-center gap-2 rounded-xl bg-[#6B8E76] hover:bg-[#5c7c66] text-white px-4 py-2.5 text-sm font-semibold transition-colors"
            >
              <Sprout className="w-4 h-4" />
              Get Advisory
            </Link>
            <Link
              to="/image-analyzer"
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white px-4 py-2.5 text-sm font-semibold transition-colors"
            >
              <ScanSearch className="w-4 h-4 text-[#84CC16]" />
              Analyze Image
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 hover:bg-white/10 text-white px-4 py-2.5 text-sm font-semibold transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 space-y-8">
        {/* Overview Cards */}
        <section
          aria-label="Dashboard Overview"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
        >
          <div className="bg-white rounded-2xl border border-[#1B4D3E]/12 shadow-sm p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#192A24]/60 block">
                Total Soil Tests
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-[#192A24]">
                {stats.totalSoilTests}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#1B4D3E]/12 shadow-sm p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#192A24]/60 block">
                Total Advisories
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-[#192A24]">
                {stats.totalAdvisories}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#1B4D3E]/12 shadow-sm p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
              <ScanSearch className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#192A24]/60 block">
                AI Image Analyses
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-[#192A24]">
                {stats.totalImageAnalyses ?? recentImageAnalyses.length}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#1B4D3E]/12 shadow-sm p-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1B4D3E]/10 text-[#1B4D3E] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#192A24]/60 block">
                Recent Activity
              </span>
              <span className="text-lg sm:text-xl font-bold text-[#192A24]">
                {formatDate(stats.lastActivityAt)}
              </span>
            </div>
          </div>
        </section>

        {/* Recent Advisories */}
        <section className="bg-white rounded-2xl border border-[#1B4D3E]/12 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#192A24]">Recent Advisories</h2>
              <p className="text-sm text-[#192A24]/70 mt-0.5">
                Saved crop, pest, organic, and pesticide safety advisories linked to your account.
              </p>
            </div>
            <Link
              to="/advisory"
              className="text-sm font-semibold text-[#1B4D3E] hover:underline"
            >
              Generate New Advisory
            </Link>
          </div>

          {recentAdvisories.length === 0 ? (
            <div className="rounded-xl bg-[#FAF8F2] border border-[#6B8E76]/25 p-6 text-center space-y-3">
              <p className="text-sm font-medium text-[#192A24]">
                You have not generated any advisories yet.
              </p>
              <p className="text-xs text-[#192A24]/70 max-w-md mx-auto">
                Enter your crop, growth stage, and field symptoms to receive a tailored IPM and organic farming advisory.
              </p>
              <Link
                to="/advisory"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4D3E] text-white px-4 py-2 text-xs font-semibold hover:bg-[#153d31] transition-colors"
              >
                Start First Advisory
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {recentAdvisories.map((adv) => (
                <div
                  key={adv.id}
                  className="rounded-xl bg-[#FAF8F2]/70 border border-[#6B8E76]/25 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-[#192A24]">
                        {adv.crop?.name || 'Crop not specified'}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#1B4D3E] font-semibold">
                        {adv.pestObservation?.pestName || 'Symptom-based observation'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#192A24]/70">
                      <span>Date: {formatDate(adv.createdAt)}</span>
                      <span className="font-mono break-all">
                        Advisory ID: {adv.id}
                      </span>
                      {adv.pestObservation?.severity && (
                        <span className="capitalize">
                          Severity: {adv.pestObservation.severity}
                        </span>
                      )}
                    </div>
                  </div>

                  <Link
                    to={`/advisory?advisoryId=${encodeURIComponent(adv.id)}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153d31] text-white px-4 py-2 text-xs sm:text-sm font-semibold transition-colors shrink-0"
                  >
                    Open Advisory
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Soil Tests */}
        <section className="bg-white rounded-2xl border border-[#1B4D3E]/12 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#192A24]">Recent Soil Tests</h2>
              <p className="text-sm text-[#192A24]/70 mt-0.5">
                Laboratory soil test reports and nutrient readings saved to your account.
              </p>
            </div>
            <Link
              to="/soil-test"
              className="text-sm font-semibold text-[#1B4D3E] hover:underline"
            >
              Submit New Soil Test
            </Link>
          </div>

          {recentSoilTests.length === 0 ? (
            <div className="rounded-xl bg-[#FAF8F2] border border-[#6B8E76]/25 p-6 text-center space-y-3">
              <p className="text-sm font-medium text-[#192A24]">
                You have not saved any soil test reports yet.
              </p>
              <p className="text-xs text-[#192A24]/70 max-w-md mx-auto">
                Upload your soil test sheet or enter pH, EC, organic carbon, and nutrient readings to reuse them in advisories.
              </p>
              <Link
                to="/soil-test"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4D3E] text-white px-4 py-2 text-xs font-semibold hover:bg-[#153d31] transition-colors"
              >
                Add Soil Test Report
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {recentSoilTests.map((st) => (
                <div
                  key={st.id}
                  className="rounded-xl bg-[#FAF8F2]/70 border border-[#6B8E76]/25 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-sm font-bold text-[#192A24]">
                        Recorded {formatDate(st.createdAt)}
                      </span>
                      {st.cropName && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-white border border-[#6B8E76]/30 text-[#1B4D3E] font-semibold">
                          Crop: {st.cropName}
                        </span>
                      )}
                      {st.reportFileName && (
                        <span className="text-xs text-[#192A24]/65">
                          Report: {st.reportFileName}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#192A24]/85">
                      <span>
                        <strong>pH:</strong> {st.ph}
                      </span>
                      <span>
                        <strong>EC:</strong> {st.electricalConductivity}{' '}
                        {st.nutrientUnits.electricalConductivity || ''}
                      </span>
                      <span>
                        <strong>OC:</strong> {st.organicCarbon}{' '}
                        {st.nutrientUnits.organicCarbon || ''}
                      </span>
                      <span>
                        <strong>N:</strong> {st.nitrogen}{' '}
                        {st.nutrientUnits.nitrogen || ''}
                      </span>
                      <span>
                        <strong>P:</strong> {st.phosphorus}{' '}
                        {st.nutrientUnits.phosphorus || ''}
                      </span>
                      <span>
                        <strong>K:</strong> {st.potassium}{' '}
                        {st.nutrientUnits.potassium || ''}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/soil-test?soilTestId=${encodeURIComponent(st.id)}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#1B4D3E] text-[#1B4D3E] hover:bg-[#1B4D3E]/5 px-3.5 py-2 text-xs font-semibold transition-colors"
                    >
                      View Soil Test
                    </Link>
                    <Link
                      to={`/advisory?soilTestId=${encodeURIComponent(st.id)}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#6B8E76] hover:bg-[#5c7c66] text-white px-3.5 py-2 text-xs font-semibold transition-colors"
                    >
                      Use in Advisory
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent AI Image Analyses */}
        <section className="bg-white rounded-2xl border border-[#1B4D3E]/12 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#192A24]">
                Recent AI Image Analyses
              </h2>
              <p className="text-sm text-[#192A24]/70 mt-0.5">
                Visual crop, pest, nutrient, or product inspections saved to your account.
              </p>
            </div>
            <Link
              to="/image-analyzer"
              className="text-sm font-semibold text-[#1B4D3E] hover:underline"
            >
              Analyze New Image
            </Link>
          </div>

          {recentImageAnalyses.length === 0 ? (
            <div className="rounded-xl bg-[#FAF8F2] border border-[#6B8E76]/25 p-6 text-center space-y-3">
              <p className="text-sm font-medium text-[#192A24]">
                You have not run any AI image analyses yet.
              </p>
              <p className="text-xs text-[#192A24]/70 max-w-md mx-auto">
                Upload a photo of crop symptoms, an insect, or a pesticide bottle on the AI Image Analyzer page to save structured findings here.
              </p>
              <Link
                to="/image-analyzer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4D3E] text-white px-4 py-2 text-xs font-semibold hover:bg-[#153d31] transition-colors"
              >
                Open AI Image Analyzer
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {recentImageAnalyses.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-[#FAF8F2]/70 border border-[#6B8E76]/25 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-[#192A24]">
                        {item.identification}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#1B4D3E] font-semibold">
                        {item.imageCategory.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#192A24]/70">
                      <span>Date: {formatDate(item.createdAt)}</span>
                      <span>
                        Confidence: {item.confidenceLevel.replace(/_/g, ' ')}
                      </span>
                      <span className="font-mono break-all">ID: {item.id}</span>
                    </div>
                  </div>

                  <Link
                    to={`/image-analyzer?analysisId=${encodeURIComponent(item.id)}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B4D3E] hover:bg-[#153d31] text-white px-4 py-2 text-xs sm:text-sm font-semibold transition-colors shrink-0"
                  >
                    Open Analysis
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default DashboardPage;

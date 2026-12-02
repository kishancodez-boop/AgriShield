import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Shield, Menu, X, Globe, LogOut } from 'lucide-react';
import { LANGUAGE_OPTIONS, SupportedLanguage } from '../i18n';
import { useAuth } from '../context/AuthContext';

interface NavItem {
  key: 'home' | 'advisory' | 'imageAnalyzer' | 'soilTest' | 'organic' | 'pesticides';
  path: string;
}

const navItems: NavItem[] = [
  { key: 'home', path: '/' },
  { key: 'advisory', path: '/advisory' },
  { key: 'imageAnalyzer', path: '/image-analyzer' },
  { key: 'soilTest', path: '/soil-test' },
  { key: 'organic', path: '/organic' },
  { key: 'pesticides', path: '/pesticides' },
];

export const Navbar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const currentLanguage: SupportedLanguage =
    i18n.language === 'kn' || i18n.language === 'hi' ? i18n.language : 'en';

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    void i18n.changeLanguage(e.target.value as SupportedLanguage);
  };

  const toggleMobileMenu = (): void => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = (): void => {
    setIsMobileMenuOpen(false);
  };

  const handleLogout = async (): Promise<void> => {
    closeMobileMenu();
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="bg-white border-b border-[#E6E2D8] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">

        {/* BRAND LOGO */}
        <Link to="/" onClick={closeMobileMenu} className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#1B4D3E] flex items-center justify-center text-white transition-colors group-hover:bg-[#143B30] shadow-sm">
            <Shield className="w-5 h-5 text-emerald-300" />
          </div>
          <div>
            <span className="text-lg sm:text-xl font-bold tracking-tight text-[#1B4D3E] block leading-none">
              {t('brand.name')}
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-[#6B8E76] mt-0.5">
              {t('brand.subtitle')}
            </span>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION LINKS */}
        <nav className="hidden xl:flex items-center gap-5 text-sm font-medium">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive
                  ? 'text-[#1B4D3E] font-semibold border-b-2 border-[#1B4D3E] pb-1 whitespace-nowrap'
                  : 'text-stone-700 hover:text-[#1B4D3E] transition-colors pb-1 whitespace-nowrap'
              }
            >
              {t(`nav.${item.key}`)}
            </NavLink>
          ))}

          {isAuthenticated ? (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  isActive
                    ? 'text-[#1B4D3E] font-semibold border-b-2 border-[#1B4D3E] pb-1 whitespace-nowrap'
                    : 'text-stone-700 hover:text-[#1B4D3E] transition-colors pb-1 whitespace-nowrap'
                }
              >
                {t('nav.dashboard')}
              </NavLink>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6E2D8] bg-[#FAF8F2] hover:bg-red-50 hover:border-red-200 hover:text-red-800 px-3 py-1.5 text-sm font-medium text-[#192A24] transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  isActive
                    ? 'text-[#1B4D3E] font-semibold border-b-2 border-[#1B4D3E] pb-1 whitespace-nowrap'
                    : 'text-stone-700 hover:text-[#1B4D3E] transition-colors pb-1 whitespace-nowrap'
                }
              >
                {t('nav.login')}
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  isActive
                    ? 'rounded-xl bg-[#153d31] text-white px-3.5 py-1.5 font-semibold whitespace-nowrap'
                    : 'rounded-xl bg-[#1B4D3E] hover:bg-[#153d31] text-white px-3.5 py-1.5 font-semibold transition-colors whitespace-nowrap'
                }
              >
                {t('nav.register')}
              </NavLink>
            </>
          )}
        </nav>

        {/* RIGHT CONTROLS: LANGUAGE SELECTOR & MOBILE TOGGLE */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="relative flex items-center">
            <Globe className="w-4 h-4 text-[#6B8E76] absolute left-2.5 pointer-events-none" />
            <select
              value={currentLanguage}
              onChange={handleLanguageChange}
              aria-label={t('nav.language')}
              className="pl-8 pr-3 py-2 rounded-xl bg-[#FAF8F2] hover:bg-stone-100 border border-[#E6E2D8] focus:border-[#1B4D3E] focus:outline-none text-xs sm:text-sm font-medium text-[#192A24] cursor-pointer transition-colors"
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-label={t('nav.toggleMenu')}
            aria-expanded={isMobileMenuOpen}
            className="xl:hidden p-2 rounded-xl text-stone-700 hover:text-[#1B4D3E] hover:bg-[#FAF8F2] border border-transparent hover:border-[#E6E2D8] transition"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6 text-[#1B4D3E]" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

      </div>

      {/* MOBILE / TABLET NAVIGATION DROPDOWN */}
      {isMobileMenuOpen && (
        <div className="xl:hidden border-t border-[#E6E2D8] bg-white px-4 pt-3 pb-5 space-y-1.5 text-sm font-medium text-stone-700">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                isActive
                  ? 'block px-3 py-2.5 rounded-xl text-[#1B4D3E] font-semibold bg-[#FAF8F2]'
                  : 'block px-3 py-2.5 rounded-xl hover:bg-[#FAF8F2] hover:text-[#1B4D3E] transition'
              }
            >
              {t(`nav.${item.key}`)}
            </NavLink>
          ))}

          <div className="pt-2 mt-2 border-t border-[#E6E2D8] space-y-1.5">
            {isAuthenticated ? (
              <>
                <NavLink
                  to="/dashboard"
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    isActive
                      ? 'block px-3 py-2.5 rounded-xl text-[#1B4D3E] font-semibold bg-[#FAF8F2]'
                      : 'block px-3 py-2.5 rounded-xl hover:bg-[#FAF8F2] hover:text-[#1B4D3E] transition'
                  }
                >
                  {t('nav.dashboard')}
                </NavLink>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="w-full text-left flex items-center gap-2 px-3 py-2.5 rounded-xl text-red-800 hover:bg-red-50 font-medium transition"
                >
                  <LogOut className="w-4 h-4" />
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    isActive
                      ? 'block px-3 py-2.5 rounded-xl text-[#1B4D3E] font-semibold bg-[#FAF8F2]'
                      : 'block px-3 py-2.5 rounded-xl hover:bg-[#FAF8F2] hover:text-[#1B4D3E] transition'
                  }
                >
                  {t('nav.login')}
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    isActive
                      ? 'block px-3 py-2.5 rounded-xl text-white font-semibold bg-[#153d31]'
                      : 'block px-3 py-2.5 rounded-xl text-white font-semibold bg-[#1B4D3E] hover:bg-[#153d31] transition'
                  }
                >
                  {t('nav.register')}
                </NavLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

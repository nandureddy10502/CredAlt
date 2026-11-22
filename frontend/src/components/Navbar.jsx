import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './LedgerPrimitives';
import {
  LayoutDashboard,
  FilePlus2,
  SlidersHorizontal,
  LogOut,
  FileText,
  Menu,
  X,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, isOfficer, isApplicant, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U';

  const navItems = [];
  if (isOfficer) {
    navItems.push({ to: '/dashboard', label: 'Underwriting queue', icon: LayoutDashboard });
  }
  if (isApplicant) {
    navItems.push({ to: '/portal', label: 'Credit portal', icon: FileText });
  }
  navItems.push({
    to: '/apply',
    label: isOfficer ? 'New intake' : 'Apply for credit',
    icon: FilePlus2,
  });
  navItems.push({ to: '/model', label: 'Scoring model', icon: SlidersHorizontal });

  return (
    <header className="sticky top-0 z-40 w-full border-b border-hairline bg-ledger-surface">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="flex items-center gap-2 text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 rounded-md"
          >
            <BrandMark className="w-5 h-5 text-accent shrink-0" />
            <span className="text-base font-semibold leading-none text-ink-primary">
              CredAlt
            </span>
          </Link>

          {/* Primary Navigation */}
          {isAuthenticated && (
            <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
              {navItems.map(({ to, label, icon: Icon }) => {
                const active = isActive(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`h-9 px-3 rounded-lg inline-flex items-center gap-2 text-sm transition-colors duration-150 ease-ledger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
                      active
                        ? 'bg-ledger-raised text-ink-primary font-medium'
                        : 'text-ink-secondary hover:text-ink-primary hover:bg-ledger-bg'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        {/* Account Controls */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-ledger-raised border border-hairline text-ink-primary flex items-center justify-center text-xs font-mono font-medium">
                  {initials}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-[13px] font-medium text-ink-primary">
                    {user?.name}
                  </div>
                  <div className="text-xs text-ink-muted">
                    {isOfficer ? 'Loan officer' : 'Applicant'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="h-9 w-9 inline-flex items-center justify-center text-ink-muted hover:text-ink-primary hover:bg-ledger-raised rounded-lg transition-colors duration-150 ease-ledger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="md:hidden h-9 w-9 inline-flex items-center justify-center text-ink-secondary hover:text-ink-primary hover:bg-ledger-raised rounded-lg transition-colors duration-150 ease-ledger"
                aria-label="Toggle navigation menu"
              >
                {mobileOpen ? (
                  <X className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Menu className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-4 text-sm">
              <Link
                to="/login"
                className="text-ink-secondary hover:text-ink-primary transition-colors duration-150 ease-ledger"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="h-9 px-4 inline-flex items-center rounded-lg bg-accent text-white hover:bg-accent-hover font-medium transition-colors duration-150 ease-ledger active:scale-[0.98]"
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {isAuthenticated && mobileOpen && (
        <nav className="md:hidden border-t border-hairline bg-ledger-surface px-6 py-3 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`h-10 px-3 rounded-lg flex items-center gap-2 text-sm transition-colors duration-150 ease-ledger ${
                  active
                    ? 'bg-ledger-raised text-ink-primary font-medium'
                    : 'text-ink-secondary hover:text-ink-primary hover:bg-ledger-bg'
                }`}
              >
                <Icon className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}

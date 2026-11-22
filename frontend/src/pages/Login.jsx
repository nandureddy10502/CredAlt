import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandMark, ScoreScaleBar } from '../components/LedgerPrimitives';
import {
  User,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Briefcase,
} from 'lucide-react';

const SAMPLE_SHAP_ROWS = [
  { label: 'Digital wallet activity', value: '54 txns/mo', impact: 14.2, pct: 76, positive: true },
  { label: 'Utility payment history', value: '1.5 days avg', impact: 9.6, pct: 54, positive: true },
  { label: 'Mobile recharge cadence', value: '91% regular', impact: 6.4, pct: 38, positive: true },
  { label: 'Seasonal cash variance', value: '$1,640/mo', impact: -2.8, pct: 20, positive: false },
];

export default function Login({ initialMode = 'login' }) {
  const [isRegister, setIsRegister] = useState(initialMode === 'register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('applicant');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const { login, register, authError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      if (isRegister) {
        if (!name.trim()) throw new Error('Full name is required');
        const user = await register(name, email, password, role);
        navigate(user.role === 'loan_officer' ? '/dashboard' : '/portal');
      } else {
        const user = await login(email, password);
        const destination = from || (user.role === 'loan_officer' ? '/dashboard' : '/portal');
        navigate(destination);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Check your credentials and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMessage(null);
    setSubmitting(true);
    setIsRegister(false);

    try {
      const user = await login(demoEmail, demoPassword);
      navigate(user.role === 'loan_officer' ? '/dashboard' : '/portal');
    } catch (err) {
      setErrorMessage(
        err.message.includes('503') || err.message.includes('Database Service Unavailable')
          ? 'MongoDB is currently offline. Check Atlas network access or local database status.'
          : err.message
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ledger-bg text-ink-primary grid grid-cols-1 lg:grid-cols-12">
      {/* Left Column: Quiet Authentication Form */}
      <div className="lg:col-span-5 bg-ledger-surface border-b lg:border-b-0 lg:border-r border-hairline flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-14">
        <div className="flex items-center gap-2">
          <BrandMark className="w-5 h-5 text-accent" />
          <span className="text-base font-semibold leading-none text-ink-primary">
            CredAlt
          </span>
        </div>

        <div className="w-full max-w-sm mx-auto my-12 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-medium text-ink-primary leading-tight">
              {isRegister ? 'Create your account' : 'Sign in to CredAlt'}
            </h1>
            <p className="text-sm text-ink-secondary">
              {isRegister
                ? 'Register as a borrower or loan officer to access underwriting records'
                : 'Access the underwriting queue or review your credit applications'}
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 p-1 rounded-lg bg-ledger-raised border border-hairline text-[13px]">
            <button
              type="button"
              onClick={() => {
                setIsRegister(false);
                setErrorMessage(null);
              }}
              className={`h-8 rounded-md transition-colors duration-150 ease-ledger ${
                !isRegister
                  ? 'bg-ledger-surface text-ink-primary font-medium shadow-card'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(true);
                setErrorMessage(null);
              }}
              className={`h-8 rounded-md transition-colors duration-150 ease-ledger ${
                isRegister
                  ? 'bg-ledger-surface text-ink-primary font-medium shadow-card'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              Create account
            </button>
          </div>

          {(errorMessage || authError) && (
            <div className="p-3 rounded-lg bg-signal-riskSoft border border-signal-risk/20 text-[13px] text-signal-risk flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
              <div className="leading-snug">{errorMessage || authError}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div className="space-y-2">
                <label className="block text-[13px] font-medium text-ink-primary">
                  Full name
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.5}
                  />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Sarah Jenkins"
                    className="w-full h-10 text-sm pl-9 pr-3 rounded-lg border border-hairline bg-ledger-surface text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition-colors duration-150"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-[13px] font-medium text-ink-primary">
                Email
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@organization.com"
                  className="w-full h-10 text-sm pl-9 pr-3 rounded-lg border border-hairline bg-ledger-surface text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition-colors duration-150"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[13px] font-medium text-ink-primary">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full h-10 text-sm pl-9 pr-3 rounded-lg border border-hairline bg-ledger-surface text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition-colors duration-150"
                />
              </div>
            </div>

            {isRegister && (
              <div className="space-y-2">
                <label className="block text-[13px] font-medium text-ink-primary">
                  Account role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('applicant')}
                    className={`p-3 rounded-lg border text-left transition-colors duration-150 ${
                      role === 'applicant'
                        ? 'border-accent bg-accent-soft text-ink-primary'
                        : 'border-hairline bg-ledger-surface text-ink-secondary hover:bg-ledger-bg'
                    }`}
                  >
                    <User className="w-4 h-4 mb-2 text-ink-muted" strokeWidth={1.5} />
                    <div className="text-[13px] font-medium text-ink-primary">Applicant</div>
                    <div className="text-xs text-ink-muted mt-0.5">Borrower portal</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('loan_officer')}
                    className={`p-3 rounded-lg border text-left transition-colors duration-150 ${
                      role === 'loan_officer'
                        ? 'border-accent bg-accent-soft text-ink-primary'
                        : 'border-hairline bg-ledger-surface text-ink-secondary hover:bg-ledger-bg'
                    }`}
                  >
                    <Briefcase className="w-4 h-4 mb-2 text-ink-muted" strokeWidth={1.5} />
                    <div className="text-[13px] font-medium text-ink-primary">Loan officer</div>
                    <div className="text-xs text-ink-muted mt-0.5">Underwriting queue</div>
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 mt-2 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors duration-150 ease-ledger active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Signing in</span>
                </>
              ) : (
                <>
                  <span>{isRegister ? 'Create account' : 'Sign in'}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </>
              )}
            </button>
          </form>

          {/* Demo Accounts */}
          <div className="pt-6 border-t border-hairline space-y-3">
            <div className="text-xs text-ink-muted">Demo accounts</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleDemoLogin('officer@credalt.io', 'Password123!')}
                className="p-3 rounded-lg border border-hairline bg-ledger-bg hover:bg-ledger-raised text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
              >
                <div className="text-[13px] font-medium text-ink-primary">Loan officer</div>
                <div className="text-xs text-ink-muted font-mono truncate mt-0.5">
                  officer@credalt.io
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('borrower@credalt.io', 'Password123!')}
                className="p-3 rounded-lg border border-hairline bg-ledger-bg hover:bg-ledger-raised text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
              >
                <div className="text-[13px] font-medium text-ink-primary">Applicant</div>
                <div className="text-xs text-ink-muted font-mono truncate mt-0.5">
                  borrower@credalt.io
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="text-xs text-ink-muted">
          Alternative credit scoring for informal-economy borrowers
        </div>
      </div>

      {/* Right Column: Product Dossier Preview Moment */}
      <div className="hidden lg:flex lg:col-span-7 bg-ledger-raised flex-col justify-center px-14 xl:px-20 py-12">
        <div className="max-w-xl space-y-8 animate-enter">
          <div className="space-y-3">
            <h2 className="text-[32px] leading-[1.15] font-medium text-ink-primary tracking-[-0.02em]">
              Underwrite borrowers without formal credit bureaus
            </h2>
            <p className="text-[15px] leading-relaxed text-ink-secondary max-w-lg">
              CredAlt evaluates repayment capacity from mobile wallet velocity, utility bill consistency, and gig platform ratings, paired with local SHAP attribution and plain-English credit memos.
            </p>
          </div>

          {/* Sample Underwriting Dossier Card */}
          <div className="bg-ledger-surface rounded-xl border border-hairline shadow-card overflow-hidden">
            {/* Dossier Header */}
            <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-ink-primary">Amina Khatun</div>
                <div className="text-xs text-ink-muted mt-0.5">
                  Street market merchant · $1,200 working capital
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-mono text-ink-muted tabular">CR-48291A</div>
                <div className="inline-flex items-center gap-2 text-xs text-signal-positive mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-signal-positive" />
                  <span>Approved</span>
                </div>
              </div>
            </div>

            {/* Score & Calibrated Scale */}
            <div className="p-6 space-y-6">
              <div className="flex items-end justify-between gap-6">
                <div>
                  <div className="text-xs text-ink-muted">Trust score</div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-[32px] leading-none font-medium font-mono tabular text-ink-primary">
                      86
                    </span>
                    <span className="text-xs font-mono text-ink-muted tabular">/100</span>
                    <span className="text-xs font-medium text-signal-positive ml-2">Prime</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-ink-muted">Default probability</div>
                  <div className="text-sm font-mono font-medium tabular text-ink-primary mt-1">
                    2.4%
                  </div>
                </div>
              </div>

              <ScoreScaleBar score={86} tier="EXCELLENT" />

              {/* SHAP Attribution Mini-Ledger */}
              <div className="pt-4 border-t border-hairline space-y-3">
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>Top SHAP drivers</span>
                  <span>Point shift</span>
                </div>
                <div className="space-y-3">
                  {SAMPLE_SHAP_ROWS.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-12 items-center gap-3 text-[13px]"
                    >
                      <div className="col-span-5 text-ink-primary truncate">{row.label}</div>
                      <div className="col-span-3 font-mono text-xs text-ink-muted tabular text-right">
                        {row.value}
                      </div>
                      <div className="col-span-2">
                        <div className="w-full h-1.5 bg-ledger-raised rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${row.pct}%`,
                              backgroundColor: row.positive ? '#15803d' : '#b91c1c',
                            }}
                          />
                        </div>
                      </div>
                      <div
                        className={`col-span-2 font-mono text-xs tabular text-right font-medium ${
                          row.positive ? 'text-signal-positive' : 'text-signal-risk'
                        }`}
                      >
                        {row.positive ? '+' : ''}
                        {row.impact.toFixed(1)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk Memo Excerpt */}
              <div className="p-4 rounded-lg bg-ledger-bg border border-hairline text-[13px] leading-relaxed text-ink-secondary">
                Consistent daily merchant wallet settlements and near-zero utility delinquency outweigh mild seasonal cashflow variance. Recommended for standard micro-lending approval.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

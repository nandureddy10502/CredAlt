import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../config/api';
import { formatCurrency, formatLivelihood } from './LedgerPrimitives';
import {
  Smartphone,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Star,
  Clock,
  Layers,
  AlertCircle,
} from 'lucide-react';

const PRESETS = [
  {
    label: 'Prime driver',
    description: 'High wallet activity, 4.92 rating, on-time utilities',
    data: {
      fullName: 'Tariq Al-Mansoor',
      email: 'tariq.driver@expressride.me',
      phone: '+1 555-8921',
      employmentType: 'gig_worker',
      city: 'Metro City',
      monthlyIncomeEstimate: 2400,
      requestedLoanAmount: 2000,
      loanPurpose: 'EV battery replacement',
      wallet_transaction_frequency: 78,
      avg_utility_days_late: 0.5,
      prepaid_recharge_regularity: 96,
      gig_platform_rating: 4.92,
      microloan_repayment_ratio: 0.98,
    },
  },
  {
    label: 'Market merchant',
    description: 'Steady cashflow, minor utility delay, 4.60 rating',
    data: {
      fullName: 'Amina Khatun',
      email: 'amina.khatun@bazaartrade.org',
      phone: '+1 555-4312',
      employmentType: 'street_vendor',
      city: 'Old Quarter',
      monthlyIncomeEstimate: 1600,
      requestedLoanAmount: 1200,
      loanPurpose: 'Seasonal inventory purchase',
      wallet_transaction_frequency: 45,
      avg_utility_days_late: 3.2,
      prepaid_recharge_regularity: 84,
      gig_platform_rating: 4.6,
      microloan_repayment_ratio: 0.92,
    },
  },
  {
    label: 'High-risk profile',
    description: 'Irregular wallet usage, 28 days average utility delay',
    data: {
      fullName: 'Devraj Patel',
      email: 'devraj.p@workday.net',
      phone: '+1 555-7734',
      employmentType: 'daily_wage',
      city: 'Suburban Outskirts',
      monthlyIncomeEstimate: 520,
      requestedLoanAmount: 1800,
      loanPurpose: 'Emergency home and medical repairs',
      wallet_transaction_frequency: 7,
      avg_utility_days_late: 28.0,
      prepaid_recharge_regularity: 28,
      gig_platform_rating: 3.3,
      microloan_repayment_ratio: 0.52,
    },
  },
];

const STEPS = [
  { id: 1, title: 'Borrower profile' },
  { id: 2, title: 'Alternative telemetry' },
  { id: 3, title: 'Review and submit' },
];

export default function ApplicationForm() {
  const { user, token, isOfficer } = useAuth();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    nationalId: '',
    employmentType: 'gig_worker',
    city: 'Metro Urban',
    monthlyIncomeEstimate: 1500,
    requestedLoanAmount: 1200,
    loanPurpose: 'Working capital',
    wallet_transaction_frequency: 48,
    avg_utility_days_late: 2.0,
    prepaid_recharge_regularity: 88,
    gig_platform_rating: 4.75,
    microloan_repayment_ratio: 0.95,
  });

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' || type === 'range' ? parseFloat(value) || 0 : value,
    }));
  };

  const applyPreset = (presetData) => {
    setFormData((prev) => ({
      ...prev,
      ...presetData,
      fullName: user?.role === 'applicant' ? user.name : presetData.fullName,
      email: user?.role === 'applicant' ? user.email : presetData.email,
    }));
    setErrorMessage(null);
  };

  const validateStep1 = () => {
    if (!formData.fullName.trim()) return 'Full name is required';
    if (!formData.email.trim() || !formData.email.includes('@')) return 'Valid email address is required';
    if (!formData.phone.trim()) return 'Phone number is required';
    if (formData.requestedLoanAmount <= 0) return 'Requested principal must be greater than zero';
    return null;
  };

  const handleNext = () => {
    if (currentStep === 1) {
      const err = validateStep1();
      if (err) {
        setErrorMessage(err);
        return;
      }
    }
    setErrorMessage(null);
    setCurrentStep((s) => s + 1);
  };

  const handlePrev = () => {
    setErrorMessage(null);
    setCurrentStep((s) => s - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch(apiUrl('/api/applications'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to submit credit application.');
      }

      const newId = result.data?._id || result.data?.id;
      if (isOfficer && newId) {
        navigate(`/applications/${newId}`);
      } else {
        navigate('/portal');
      }
    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred during submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full h-10 text-sm px-3 rounded-lg border border-hairline bg-ledger-surface text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition-colors duration-150';

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12 animate-enter">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-ink-primary leading-tight">
            {isOfficer ? 'New borrower intake' : 'Apply for credit'}
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Enter borrower details and alternative behavioral telemetry for scoring
          </p>
        </div>

        {/* Sample Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-ink-muted">Sample profile</span>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset.data)}
              title={preset.description}
              className="h-8 px-3 text-xs font-medium rounded-md border border-hairline bg-ledger-surface text-ink-secondary hover:text-ink-primary hover:bg-ledger-raised transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Sheet */}
      <div className="bg-ledger-surface rounded-xl border border-hairline shadow-card overflow-hidden">
        {/* Step Bar */}
        <div className="px-6 py-4 bg-ledger-bg border-b border-hairline">
          <div className="grid grid-cols-3 gap-4">
            {STEPS.map((step) => {
              const isCurrent = step.id === currentStep;
              const isDone = step.id < currentStep;
              return (
                <div key={step.id} className="flex items-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-md font-mono text-xs tabular inline-flex items-center justify-center shrink-0 ${
                      isCurrent
                        ? 'bg-accent text-white font-medium'
                        : isDone
                        ? 'bg-accent-soft text-accent-ink font-medium'
                        : 'bg-ledger-raised text-ink-muted'
                    }`}
                  >
                    {step.id}
                  </span>
                  <span
                    className={`text-[13px] truncate ${
                      isCurrent ? 'font-medium text-ink-primary' : 'text-ink-muted'
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Progress hairline animated with transform scaleX */}
        <div className="w-full h-[2px] bg-ledger-subtle overflow-hidden">
          <div
            className="w-full h-full bg-accent origin-left transition-transform duration-300 ease-ledger"
            style={{ transform: `scaleX(${currentStep / 3})` }}
          />
        </div>

        {errorMessage && (
          <div className="mx-6 mt-6 p-3 rounded-lg bg-signal-riskSoft border border-signal-risk/20 text-[13px] text-signal-risk flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* STEP 1 */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-ink-primary">
                    Full legal name
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Sunita Devi"
                    required
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-ink-primary">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="sunita@trade.org"
                    required
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-ink-primary">
                    Phone number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 555-0192"
                    required
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-ink-primary">
                    National ID or reference
                  </label>
                  <input
                    type="text"
                    name="nationalId"
                    value={formData.nationalId}
                    onChange={handleChange}
                    placeholder="Optional"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-ink-primary">
                    Livelihood type
                  </label>
                  <select
                    name="employmentType"
                    value={formData.employmentType}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="gig_worker">Gig driver and courier</option>
                    <option value="street_vendor">Street market merchant</option>
                    <option value="freelancer">Independent artisan</option>
                    <option value="micro_merchant">Micro-retail owner</option>
                    <option value="daily_wage">Daily wage worker</option>
                    <option value="other">Other informal trade</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-ink-primary">
                    City or district
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Metro City"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-ink-primary">
                    Estimated monthly income
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted font-mono text-sm">
                      $
                    </span>
                    <input
                      type="number"
                      name="monthlyIncomeEstimate"
                      value={formData.monthlyIncomeEstimate}
                      onChange={handleChange}
                      min={100}
                      className={`${inputClass} pl-7 font-mono tabular`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-[13px] font-medium text-ink-primary">
                    Requested principal
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted font-mono text-sm">
                      $
                    </span>
                    <input
                      type="number"
                      name="requestedLoanAmount"
                      value={formData.requestedLoanAmount}
                      onChange={handleChange}
                      min={100}
                      required
                      className={`${inputClass} pl-7 font-mono tabular`}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[13px] font-medium text-ink-primary">
                  Loan purpose
                </label>
                <input
                  type="text"
                  name="loanPurpose"
                  value={formData.loanPurpose}
                  onChange={handleChange}
                  placeholder="Inventory purchase or equipment repair"
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-ink-secondary">
                These five behavioral signals replace traditional bureau histories in the XGBoost scoring model.
              </p>

              {/* Wallet Activity */}
              <div className="p-4 rounded-lg border border-hairline bg-ledger-bg space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[13px] font-medium text-ink-primary inline-flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
                    <span>Digital wallet activity</span>
                  </span>
                  <span className="text-sm font-mono font-medium tabular text-ink-primary">
                    {formData.wallet_transaction_frequency} txns/mo
                  </span>
                </div>
                <input
                  type="range"
                  name="wallet_transaction_frequency"
                  min="0"
                  max="100"
                  step="1"
                  value={formData.wallet_transaction_frequency}
                  onChange={handleChange}
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between text-xs text-ink-muted">
                  <span>Low (0–10)</span>
                  <span>Moderate (30–50)</span>
                  <span>High (70+)</span>
                </div>
              </div>

              {/* Utility Delinquency */}
              <div className="p-4 rounded-lg border border-hairline bg-ledger-bg space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[13px] font-medium text-ink-primary inline-flex items-center gap-2">
                    <Clock className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
                    <span>Average utility days late</span>
                  </span>
                  <span className="text-sm font-mono font-medium tabular text-ink-primary">
                    {Number(formData.avg_utility_days_late).toFixed(1)} days
                  </span>
                </div>
                <input
                  type="range"
                  name="avg_utility_days_late"
                  min="0"
                  max="45"
                  step="0.5"
                  value={formData.avg_utility_days_late}
                  onChange={handleChange}
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between text-xs text-ink-muted">
                  <span className="text-signal-positive">On time (0–2d)</span>
                  <span>Minor delay (5–10d)</span>
                  <span className="text-signal-risk">Delinquent (25d+)</span>
                </div>
              </div>

              {/* Recharge Regularity */}
              <div className="p-4 rounded-lg border border-hairline bg-ledger-bg space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[13px] font-medium text-ink-primary inline-flex items-center gap-2">
                    <Layers className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
                    <span>Mobile recharge regularity</span>
                  </span>
                  <span className="text-sm font-mono font-medium tabular text-ink-primary">
                    {Math.round(formData.prepaid_recharge_regularity)}%
                  </span>
                </div>
                <input
                  type="range"
                  name="prepaid_recharge_regularity"
                  min="10"
                  max="100"
                  step="1"
                  value={formData.prepaid_recharge_regularity}
                  onChange={handleChange}
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between text-xs text-ink-muted">
                  <span>Irregular (10–40%)</span>
                  <span>Steady (75–90%)</span>
                  <span>Consistent (95%+)</span>
                </div>
              </div>

              {/* Gig Rating */}
              <div className="p-4 rounded-lg border border-hairline bg-ledger-bg space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[13px] font-medium text-ink-primary inline-flex items-center gap-2">
                    <Star className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
                    <span>Gig platform rating</span>
                  </span>
                  <span className="text-sm font-mono font-medium tabular text-ink-primary">
                    {Number(formData.gig_platform_rating).toFixed(2)} / 5.0
                  </span>
                </div>
                <input
                  type="range"
                  name="gig_platform_rating"
                  min="2.0"
                  max="5.0"
                  step="0.05"
                  value={formData.gig_platform_rating}
                  onChange={handleChange}
                  className="w-full cursor-pointer"
                />
              </div>

              {/* Repayment Ratio */}
              <div className="p-4 rounded-lg border border-hairline bg-ledger-bg space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[13px] font-medium text-ink-primary inline-flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
                    <span>Microloan on-time repayment</span>
                  </span>
                  <span className="text-sm font-mono font-medium tabular text-ink-primary">
                    {Math.round(formData.microloan_repayment_ratio * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  name="microloan_repayment_ratio"
                  min="0.4"
                  max="1.0"
                  step="0.01"
                  value={formData.microloan_repayment_ratio}
                  onChange={handleChange}
                  className="w-full cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="p-5 rounded-lg bg-ledger-bg border border-hairline space-y-4">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-hairline">
                  <div>
                    <div className="text-base font-medium text-ink-primary">{formData.fullName}</div>
                    <div className="text-xs text-ink-secondary mt-0.5">
                      {formatLivelihood(formData.employmentType)} · {formData.city}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-ink-muted">Requested principal</div>
                    <div className="text-base font-mono font-medium tabular text-ink-primary mt-0.5">
                      {formatCurrency(formData.requestedLoanAmount)}
                    </div>
                  </div>
                </div>

                <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-[13px]">
                  <div>
                    <dt className="text-xs text-ink-muted">Monthly income</dt>
                    <dd className="font-mono font-medium tabular text-ink-primary mt-1">
                      {formatCurrency(formData.monthlyIncomeEstimate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Wallet activity</dt>
                    <dd className="font-mono font-medium tabular text-ink-primary mt-1">
                      {formData.wallet_transaction_frequency} txns/mo
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Utility delinquency</dt>
                    <dd className="font-mono font-medium tabular text-ink-primary mt-1">
                      {Number(formData.avg_utility_days_late).toFixed(1)} days
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Recharge regularity</dt>
                    <dd className="font-mono font-medium tabular text-ink-primary mt-1">
                      {Math.round(formData.prepaid_recharge_regularity)}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Platform rating</dt>
                    <dd className="font-mono font-medium tabular text-ink-primary mt-1">
                      {Number(formData.gig_platform_rating).toFixed(2)} / 5.0
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Microloan repayment</dt>
                    <dd className="font-mono font-medium tabular text-ink-primary mt-1">
                      {Math.round(formData.microloan_repayment_ratio * 100)}%
                    </dd>
                  </div>
                </dl>
              </div>

              <p className="text-xs text-ink-secondary leading-relaxed">
                Submitting scores the dossier with the XGBoost model, calculates SHAP feature attributions, generates a Gemini risk assessment memo, and saves the record to MongoDB.
              </p>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-hairline">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                disabled={isSubmitting}
                className="h-9 px-3 inline-flex items-center gap-2 text-[13px] font-medium rounded-lg border border-hairline text-ink-primary hover:bg-ledger-raised transition-colors duration-150"
              >
                <ArrowLeft className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
                <span>Back</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate(isOfficer ? '/dashboard' : '/portal')}
                className="h-9 px-3 text-[13px] font-medium rounded-lg border border-hairline text-ink-secondary hover:text-ink-primary hover:bg-ledger-raised transition-colors duration-150"
              >
                Cancel
              </button>
            )}

            {currentStep < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="h-9 px-4 inline-flex items-center gap-2 text-[13px] font-medium rounded-lg bg-accent text-white hover:bg-accent-hover transition-colors duration-150 ease-ledger active:scale-[0.98]"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="h-9 px-4 inline-flex items-center gap-2 text-[13px] font-medium rounded-lg bg-accent text-white hover:bg-accent-hover transition-colors duration-150 ease-ledger active:scale-[0.98] disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Scoring dossier</span>
                  </>
                ) : (
                  <>
                    <span>Submit for underwriting</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

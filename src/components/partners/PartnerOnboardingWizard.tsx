import React, { useState } from 'react';
import {
  Building,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileUp,
  Save,
  Send,
  Upload,
  User,
} from 'lucide-react';
import { Button } from '../ui/SharedPrimitives';
import { RegisterPartnerPayload, useApp } from '../../context/AppContext';
import { Partner } from '../../types/domain';

interface PartnerOnboardingWizardProps {
  onComplete: (partner: Partner) => void;
  onCancel: () => void;
}

const STEPS = [
  { id: 1, title: 'Company Profile', subtitle: 'Entity & tax details', icon: Building },
  { id: 2, title: 'Primary Contact', subtitle: 'Territory & owner', icon: User },
  { id: 3, title: 'Compliance Docs', subtitle: 'KYB & NDA uploads', icon: FileUp },
  { id: 4, title: 'Review & Submit', subtitle: 'Confirm registration', icon: CheckCircle2 },
];

const DOC_OPTIONS: {
  type: Partner['documents'][number]['type'];
  label: string;
  mandatory: boolean;
  hint: string;
}[] = [
  {
    type: 'Certificate of Incorporation',
    label: 'Certificate of Incorporation',
    mandatory: true,
    hint: 'PDF or PNG · Official company registration document',
  },
  {
    type: 'Tax Registration (GSTIN/EIN)',
    label: 'Tax Registration (GSTIN / EIN / VAT)',
    mandatory: true,
    hint: 'PDF or PNG · Active regional tax registration certificate',
  },
  {
    type: 'Signed NDA',
    label: 'Signed Mutual NDA',
    mandatory: true,
    hint: 'PDF · Countersigned Netlabs Mutual Non-Disclosure Agreement',
  },
  {
    type: 'Banking & Compliance',
    label: 'Banking & Compliance Declaration',
    mandatory: false,
    hint: 'Optional at initial submission; required before activation',
  },
];

export const PartnerOnboardingWizard: React.FC<PartnerOnboardingWizardProps> = ({
  onComplete,
  onCancel,
}) => {
  const { registerPartner } = useApp();
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState<RegisterPartnerPayload>({
    companyName: '',
    legalName: '',
    domain: '',
    partnerType: 'System Integrator',
    tier: 'Select',
    region: 'APAC',
    country: 'India',
    taxId: '',
    primaryContactName: '',
    primaryContactEmail: '',
    primaryContactPhone: '',
    uploadedDocTypes: [],
  });

  const updateField = <K extends keyof RegisterPartnerPayload>(
    key: K,
    value: RegisterPartnerPayload[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const toggleDocUpload = (docType: Partner['documents'][number]['type']) => {
    setForm((prev) => {
      const exists = prev.uploadedDocTypes.includes(docType);
      return {
        ...prev,
        uploadedDocTypes: exists
          ? prev.uploadedDocTypes.filter((t) => t !== docType)
          : [...prev.uploadedDocTypes, docType],
      };
    });
  };

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: Record<string, string> = {};
    if (targetStep === 1) {
      if (!form.companyName.trim()) nextErrors.companyName = 'Company name is required.';
      if (!form.domain.trim() || !form.domain.includes('.'))
        nextErrors.domain = 'Enter a valid corporate domain (e.g. company.com).';
      if (!form.taxId.trim()) nextErrors.taxId = 'Tax / Business registration ID is required.';
    }
    if (targetStep === 2) {
      if (!form.primaryContactName.trim())
        nextErrors.primaryContactName = 'Primary contact name is required.';
      if (!form.primaryContactEmail.trim() || !form.primaryContactEmail.includes('@'))
        nextErrors.primaryContactEmail = 'Enter a valid work email address.';
      if (!form.country.trim()) nextErrors.country = 'Country is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const handleSaveDraft = () => {
    if (!form.companyName.trim()) {
      setErrors({ companyName: 'Enter at least a company name to save a draft.' });
      setStep(1);
      return;
    }
    const created = registerPartner({
      ...form,
      domain: form.domain.trim() || 'pending-domain.com',
      taxId: form.taxId.trim() || 'PENDING-TAX-ID',
      primaryContactName: form.primaryContactName.trim() || 'Pending Contact',
      primaryContactEmail: form.primaryContactEmail.trim() || 'pending@partner-demo.com',
      country: form.country.trim() || 'India',
      saveAsDraft: true,
    });
    onComplete(created);
  };

  const handleSubmit = () => {
    if (!validateStep(1)) {
      setStep(1);
      return;
    }
    if (!validateStep(2)) {
      setStep(2);
      return;
    }
    const created = registerPartner({ ...form, saveAsDraft: false });
    onComplete(created);
  };

  const progressPercent = Math.round((step / STEPS.length) * 100);
  const trackFillPercent = ((step - 1) / (STEPS.length - 1)) * 100;

  const inputClass = (field: string) =>
    `w-full px-3.5 py-2.5 text-sm bg-white border rounded-[10px] text-[#1E293B] placeholder:text-[#94A3B8] focus:ring-3 focus:ring-[#7C3AED]/12 outline-none transition-all ${
      errors[field]
        ? 'border-[#EF4444] focus:border-[#EF4444]'
        : 'border-[#E2E8F0] hover:border-slate-300 focus:border-[#7C3AED]'
    }`;

  return (
    <div className="surface-card p-6 sm:p-8 max-w-4xl">
      {/* Header + Overall Progress Readout */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <span className="text-xs font-semibold text-[#EA580C]">Digital Partner Onboarding</span>
          <h2 className="font-display text-xl font-bold text-[#1E293B] mt-1">
            Register New Partner Organization
          </h2>
          <p className="text-xs text-[#64748B] mt-1">
            A unique Partner ID (PTR-2026-XXX) and onboarding checklist will be generated automatically.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start">
          <div className="text-right">
            <p className="text-[11px] font-medium text-[#64748B]">
              Step {step} of {STEPS.length}
            </p>
            <p className="text-xs font-bold text-[#EA580C] tabular-nums">{progressPercent}% complete</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>

      {/* Connected Horizontal Progress Stepper */}
      <div className="my-7">
        {/* Mobile compact progress bar */}
        <div className="md:hidden mb-4">
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#F97316] to-[#7C3AED] rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="relative">
          {/* Desktop connecting track line */}
          <div
            className="hidden md:block absolute top-5 left-[12%] right-[12%] h-[3px] bg-slate-100 rounded-full"
            aria-hidden="true"
          >
            <div
              className="h-full bg-gradient-to-r from-[#22C55E] via-[#F97316] to-[#7C3AED] rounded-full transition-all duration-300"
              style={{ width: `${trackFillPercent}%` }}
            />
          </div>

          <ol className="relative grid grid-cols-2 md:grid-cols-4 gap-3" aria-label="Onboarding steps">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const isCompleted = step > s.id;
              const isCurrent = step === s.id;
              return (
                <li
                  key={s.id}
                  className="flex flex-col items-center text-center px-2 py-1"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${
                      isCurrent
                        ? 'bg-[#F97316] text-white ring-4 ring-[#FFF1E6] shadow-[0_4px_12px_rgba(249,115,22,0.3)]'
                        : isCompleted
                        ? 'bg-[#22C55E] text-white ring-4 ring-[#DCFCE7]'
                        : 'bg-white border-2 border-[#E2E8F0] text-[#94A3B8]'
                    }`}
                  >
                    {isCompleted ? <Check className="w-4.5 h-4.5" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <p
                    className={`mt-2.5 text-xs font-bold ${
                      isCurrent
                        ? 'text-[#EA580C]'
                        : isCompleted
                        ? 'text-[#1E293B]'
                        : 'text-[#64748B]'
                    }`}
                  >
                    {s.title}
                  </p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">{s.subtitle}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Step Content Container */}
      <div className="rounded-[14px] bg-[#F8F9FC]/70 border border-[#E2E8F0]/80 p-5 sm:p-6">
        {/* Step 1: Company Profile */}
        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Company Name <span className="text-[#EF4444]">*</span>
              </label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => updateField('companyName', e.target.value)}
                placeholder="e.g. Summit Cloud Integrators"
                className={inputClass('companyName')}
              />
              {errors.companyName && (
                <p className="mt-1 text-xs text-[#EF4444]">{errors.companyName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Registered Legal Name
              </label>
              <input
                type="text"
                value={form.legalName}
                onChange={(e) => updateField('legalName', e.target.value)}
                placeholder="e.g. Summit Cloud Integrators Pvt Ltd"
                className={inputClass('legalName')}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Corporate Domain <span className="text-[#EF4444]">*</span>
              </label>
              <input
                type="text"
                value={form.domain}
                onChange={(e) => updateField('domain', e.target.value)}
                placeholder="e.g. summitcloud.io"
                className={inputClass('domain')}
              />
              {errors.domain && <p className="mt-1 text-xs text-[#EF4444]">{errors.domain}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Tax / Business ID (GSTIN / EIN / VAT) <span className="text-[#EF4444]">*</span>
              </label>
              <input
                type="text"
                value={form.taxId}
                onChange={(e) => updateField('taxId', e.target.value)}
                placeholder="e.g. GSTIN29AABCS1234F1Z5"
                className={inputClass('taxId')}
              />
              {errors.taxId && <p className="mt-1 text-xs text-[#EF4444]">{errors.taxId}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Partner Track
              </label>
              <select
                value={form.partnerType}
                onChange={(e) =>
                  updateField('partnerType', e.target.value as Partner['partnerType'])
                }
                className={inputClass('partnerType')}
              >
                <option value="System Integrator">System Integrator</option>
                <option value="Cloud Reseller">Cloud Reseller</option>
                <option value="Managed Service Provider">Managed Service Provider</option>
                <option value="Consulting Partner">Consulting Partner</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Initial Program Tier
              </label>
              <select
                value={form.tier}
                onChange={(e) => updateField('tier', e.target.value as Partner['tier'])}
                className={inputClass('tier')}
              >
                <option value="Registered">Registered</option>
                <option value="Select">Select</option>
                <option value="Premier">Premier</option>
              </select>
            </div>
          </div>
        )}

        {/* Step 2: Primary Contact & Territory */}
        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Primary Contact Name <span className="text-[#EF4444]">*</span>
              </label>
              <input
                type="text"
                value={form.primaryContactName}
                onChange={(e) => updateField('primaryContactName', e.target.value)}
                placeholder="e.g. Devika Menon"
                className={inputClass('primaryContactName')}
              />
              {errors.primaryContactName && (
                <p className="mt-1 text-xs text-[#EF4444]">{errors.primaryContactName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Primary Work Email <span className="text-[#EF4444]">*</span>
              </label>
              <input
                type="email"
                value={form.primaryContactEmail}
                onChange={(e) => updateField('primaryContactEmail', e.target.value)}
                placeholder="devika@summitcloud.io"
                className={inputClass('primaryContactEmail')}
              />
              {errors.primaryContactEmail && (
                <p className="mt-1 text-xs text-[#EF4444]">{errors.primaryContactEmail}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Contact Phone
              </label>
              <input
                type="tel"
                value={form.primaryContactPhone}
                onChange={(e) => updateField('primaryContactPhone', e.target.value)}
                placeholder="+91 80 4120 9900"
                className={inputClass('primaryContactPhone')}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">Region</label>
              <select
                value={form.region}
                onChange={(e) => updateField('region', e.target.value as Partner['region'])}
                className={inputClass('region')}
              >
                <option value="APAC">APAC</option>
                <option value="EMEA">EMEA</option>
                <option value="North America">North America</option>
                <option value="Middle East">Middle East</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Country <span className="text-[#EF4444]">*</span>
              </label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => updateField('country', e.target.value)}
                placeholder="e.g. India, Singapore, Germany, United States"
                className={inputClass('country')}
              />
              {errors.country && <p className="mt-1 text-xs text-[#EF4444]">{errors.country}</p>}
            </div>
          </div>
        )}

        {/* Step 3: Compliance Document Upload */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[#64748B]">
                Attach compliance documents now or leave them pending to upload later in the Partner Portal.
              </p>
              <span className="text-xs font-semibold text-[#7C3AED] tabular-nums">
                {form.uploadedDocTypes.length} of {DOC_OPTIONS.length} attached
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {DOC_OPTIONS.map((doc) => {
                const attached = form.uploadedDocTypes.includes(doc.type);
                return (
                  <button
                    key={doc.type}
                    type="button"
                    onClick={() => toggleDocUpload(doc.type)}
                    className={`p-4 rounded-[13px] border text-left transition-all duration-150 cursor-pointer ${
                      attached
                        ? 'bg-[#DCFCE7]/55 border-[#22C55E] shadow-[0_2px_10px_rgba(34,197,94,0.1)]'
                        : 'bg-white border-dashed border-slate-300 hover:border-[#7C3AED] hover:bg-[#FAF5FF]/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div>
                        <p className="text-sm font-semibold text-[#1E293B]">
                          {doc.label}{' '}
                          {doc.mandatory && <span className="text-[#EF4444] text-xs">*</span>}
                        </p>
                        <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{doc.hint}</p>
                      </div>
                      <div
                        className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 transition-colors ${
                          attached
                            ? 'bg-[#22C55E] text-white'
                            : 'bg-[#F8F9FC] text-[#64748B] border border-[#E2E8F0]'
                        }`}
                      >
                        {attached ? <Check className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                      </div>
                    </div>
                    <p
                      className={`mt-3 text-xs font-semibold ${
                        attached ? 'text-[#15803D]' : 'text-[#7C3AED]'
                      }`}
                    >
                      {attached
                        ? 'Simulated PDF attached · Click to remove'
                        : 'Click to attach simulated PDF'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 4: Review & Submit */}
        {step === 4 && (
          <div className="bg-white rounded-[12px] border border-[#E2E8F0] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#64748B]">Company Name</p>
              <p className="font-semibold text-[#1E293B] mt-0.5">{form.companyName}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Domain &amp; Tax ID</p>
              <p className="font-medium text-[#1E293B] mt-0.5">
                {form.domain} · <span className="font-mono text-xs">{form.taxId}</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Track &amp; Tier</p>
              <p className="font-medium text-[#1E293B] mt-0.5">
                {form.partnerType} · {form.tier}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Territory</p>
              <p className="font-medium text-[#1E293B] mt-0.5">
                {form.country} ({form.region})
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Primary Contact</p>
              <p className="font-medium text-[#1E293B] mt-0.5">
                {form.primaryContactName} ({form.primaryContactEmail})
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Attached Documents</p>
              <p className="font-semibold text-[#7C3AED] mt-0.5 tabular-nums">
                {form.uploadedDocTypes.length} of 4 attached
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="mt-6 pt-5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {step > 1 && (
            <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
              <ChevronLeft className="w-4 h-4" />
              Back
            </Button>
          )}
          <Button variant="secondary" onClick={handleSaveDraft}>
            <Save className="w-4 h-4" />
            Save Draft
          </Button>
        </div>

        <div>
          {step < 4 ? (
            <Button variant="orange" onClick={handleNext}>
              Continue
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button variant="primary" onClick={handleSubmit}>
              <Send className="w-4 h-4" />
              Submit for Review
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

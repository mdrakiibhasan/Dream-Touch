import React, { useState } from 'react';
import {
  Check,
  Loader2,
  MessageCircle,
  Package,
  Search,
  Scissors,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { BRAND } from '../data/products';
import { useLanguage } from '../context/LanguageContext';
import {
  lookupPublicOrderStatus,
  normalizeOrderRef,
  type PublicOrderStatus,
} from '../lib/storeService';

interface DisplayOrderStatus extends PublicOrderStatus {
  isDemo?: boolean;
}

const ORDER_STAGES = [
  { key: 'confirmed', label: 'Order Confirmed', icon: Check },
  { key: 'crafting', label: 'Crafting by Hand', icon: Scissors },
  { key: 'packing', label: 'Quality Check & Packing', icon: ShieldCheck },
  { key: 'courier', label: 'Handed to Courier', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Package },
];

const SAMPLE_ORDERS: DisplayOrderStatus[] = [
  {
    ref: 'DT-2041',
    item: 'Macrame Hanging Shelf',
    specs: 'Two Tier (18 in) · Natural Cream · Qty: 1',
    deliveryArea: 'Inside Dhaka (Mirpur)',
    courier: 'Direct Doorstep Rider · COD',
    expectedDate: 'Est. dispatch in 2 days',
    currentStep: 1,
    updatedAtLabel: 'Sample preview',
    statusNote:
      'Artisan is completing the diamond knotwork panel and fitting teak wood dowels.',
    isDemo: true,
  },
  {
    ref: 'DT-2038',
    item: 'Flower Wall Mirror',
    specs: '20 in Diameter · Golden Jute Trim · Qty: 1',
    deliveryArea: 'Outside Dhaka (Chattogram)',
    courier: 'Steadfast Courier · COD',
    expectedDate: 'Est. arrival tomorrow',
    currentStep: 3,
    updatedAtLabel: 'Sample preview',
    statusNote:
      'Double-cushioned mirror parcel has reached the Chattogram sorting hub.',
    isDemo: true,
  },
  {
    ref: 'DT-2034',
    item: 'Fringed Jute Placemats',
    specs: 'Set of 6 (14 in) · Golden Jute · Qty: 1',
    deliveryArea: 'Outside Dhaka (Sylhet)',
    courier: 'Pathao Parcel · COD Paid',
    expectedDate: 'Delivered on Dec 16',
    currentStep: 4,
    updatedAtLabel: 'Sample preview',
    statusNote: 'Received and signed with Cash on Delivery confirmation.',
    isDemo: true,
  },
];

export const OrderTrackingSection: React.FC = () => {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DisplayOrderStatus | null>(null);
  const [searchedQuery, setSearchedQuery] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const runLookup = async (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setValidationError(
        'Enter your order reference code (e.g., DT-2041).'
      );
      setResult(null);
      setSearchedQuery(null);
      return;
    }

    const normalized = normalizeOrderRef(trimmed);
    if (normalized.length < 3) {
      setValidationError('Please enter at least 3 characters (e.g., DT-2041).');
      setResult(null);
      setSearchedQuery(null);
      return;
    }

    setValidationError(null);
    setLoading(true);
    setSearchedQuery(normalized);

    try {
      // Single-document PII-free lookup on /orderStatus/{REF}
      const liveMatch = await lookupPublicOrderStatus(normalized);
      if (liveMatch) {
        setResult({ ...liveMatch, isDemo: false });
        return;
      }
    } catch {
      // If Firestore rules/network temporarily unavailable, fall back to demo sample match
    } finally {
      setLoading(false);
    }

    const demoMatch = SAMPLE_ORDERS.find((order) => order.ref === normalized);
    setResult(demoMatch ?? null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runLookup(query);
  };

  const handleTrySample = (sampleRef: string) => {
    setQuery(sampleRef);
    void runLookup(sampleRef);
  };

  return (
    <section
      id="track-order"
      aria-labelledby="track-order-heading"
      className="py-18 sm:py-22 bg-sand/35 border-t border-line scroll-mt-16"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-9">
          <p className="text-xs tracking-widest text-jute-dark font-medium mb-2">
            {t.tracking.kicker}
          </p>
          <h2
            id="track-order-heading"
            className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal leading-tight mb-2.5"
          >
            {t.tracking.heading}
          </h2>
          <p className="text-[15px] text-ink-muted leading-relaxed">
            {t.tracking.subtext}
          </p>
        </div>

        {/* Lookup Card */}
        <div className="bg-linen border border-line rounded-xl p-6 sm:p-8 shadow-[0_12px_34px_-22px_rgba(24,0,173,0.18)]">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Order reference code"
                placeholder={t.tracking.placeholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                className="w-full pl-10 pr-4 py-3 rounded-md border border-line bg-cream/70 text-sm text-charcoal placeholder:text-ink-muted/65 focus:border-brand focus:bg-linen transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-brand text-linen text-sm font-semibold hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-65 whitespace-nowrap min-h-[46px]"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{t.tracking.button}</span>
            </button>
          </form>

          {validationError && (
            <p role="alert" className="mt-2.5 text-xs font-medium text-brand-dark">
              {validationError}
            </p>
          )}

          {/* Quick-try sample codes (clean unboxed links) */}
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
            <span>{t.tracking.hint}</span>
            {SAMPLE_ORDERS.map((sample, idx) => (
              <React.Fragment key={sample.ref}>
                <button
                  type="button"
                  onClick={() => handleTrySample(sample.ref)}
                  className="font-medium text-brand hover:text-brand-dark underline underline-offset-4 cursor-pointer tabular-nums"
                >
                  {sample.ref}
                </button>
                {idx < SAMPLE_ORDERS.length - 1 && (
                  <span aria-hidden="true">·</span>
                )}
              </React.Fragment>
            ))}
            <span className="text-ink-muted/80">
              (Privacy-protected reference lookup)
            </span>
          </div>

          {/* Search Result */}
          {!loading && searchedQuery !== null && result && (
            <div className="mt-8 pt-7 border-t border-line animate-fade-in">
              {/* Order Summary Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs text-ink-muted tabular-nums mb-1">
                    Order <strong className="text-charcoal">{result.ref}</strong>{' '}
                    <span aria-hidden="true">·</span>{' '}
                    {result.isDemo ? 'Demo preview' : result.updatedAtLabel}
                  </p>
                  <h3 className="font-serif text-2xl sm:text-[26px] font-semibold text-charcoal leading-tight">
                    {result.item}
                  </h3>
                  <p className="text-sm text-ink-muted mt-0.5">{result.specs}</p>
                </div>

                <div className="sm:text-right shrink-0">
                  <p className="text-xs font-medium text-brand">
                    {ORDER_STAGES[Math.min(4, Math.max(0, result.currentStep))].label}
                  </p>
                  <p className="text-sm font-semibold text-charcoal mt-0.5">
                    {result.expectedDate}
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">
                    {result.deliveryArea}
                  </p>
                </div>
              </div>

              {/* 5-Stage Progress Timeline */}
              <ol
                aria-label="Order progress"
                className="grid grid-cols-1 md:grid-cols-5 gap-4 md:gap-2 mb-7"
              >
                {ORDER_STAGES.map((stage, index) => {
                  const Icon = stage.icon;
                  const clampedStep = Math.min(4, Math.max(0, result.currentStep));
                  const isCompleted = index < clampedStep;
                  const isActive = index === clampedStep;
                  const statusText = isCompleted
                    ? 'Completed'
                    : isActive
                      ? 'In Progress'
                      : 'Pending';

                  return (
                    <li
                      key={stage.key}
                      aria-current={isActive ? 'step' : undefined}
                      className="flex md:flex-col items-start md:items-center gap-3 md:gap-2.5 md:text-center relative"
                    >
                      {index < ORDER_STAGES.length - 1 && (
                        <span
                          aria-hidden="true"
                          className={`hidden md:block absolute top-5 left-[calc(50%+20px)] w-[calc(100%-40px)] h-[2px] ${
                            index < clampedStep ? 'bg-brand' : 'bg-line'
                          }`}
                        />
                      )}

                      <div
                        className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                          isCompleted
                            ? 'bg-brand border-brand text-linen'
                            : isActive
                              ? 'bg-brand-soft border-brand text-brand ring-4 ring-brand/12'
                              : 'bg-cream border-line text-ink-muted/60'
                        }`}
                      >
                        <Icon className="w-[18px] h-[18px]" strokeWidth={1.8} />
                      </div>

                      <div>
                        <p
                          className={`text-xs font-semibold leading-snug ${
                            isCompleted || isActive
                              ? 'text-charcoal'
                              : 'text-ink-muted/75'
                          }`}
                        >
                          {stage.label}
                        </p>
                        <p
                          className={`text-[11px] mt-0.5 ${
                            isActive
                              ? 'text-brand font-medium'
                              : isCompleted
                                ? 'text-jute-dark'
                                : 'text-ink-muted/65'
                          }`}
                        >
                          {statusText}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* Latest Studio Note & Courier Row */}
              <div className="bg-cream/80 border border-line rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-charcoal mb-0.5">
                    Latest Update · {result.courier}
                  </p>
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {result.statusNote || 'Your order is progressing smoothly in our studio.'}
                  </p>
                </div>

                <a
                  href={BRAND.messengerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-brand/35 bg-linen text-brand text-xs font-semibold hover:bg-brand-soft transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Ask on Messenger</span>
                </a>
              </div>
            </div>
          )}

          {/* Not Found State */}
          {!loading && searchedQuery !== null && !result && (
            <div className="mt-7 pt-6 border-t border-line animate-fade-in flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl font-semibold text-charcoal mb-1">
                  {t.tracking.notFound}: “{searchedQuery}”
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {t.tracking.notFoundHint}
                </p>
              </div>
              <a
                href={BRAND.messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-brand text-linen text-sm font-medium hover:bg-brand-dark transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Message Dream Touch</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

import React from 'react';
import { Clock, MapPin, PackageCheck, ShieldCheck } from 'lucide-react';
import { DELIVERY_ZONES } from '../data/products';
import { useLanguage } from '../context/LanguageContext';

/**
 * Clean Inside Dhaka vs Outside Dhaka delivery guide answering
 * common Messenger questions without inventing fixed courier fees.
 */
export const DeliveryInfoSection: React.FC = () => {
  const { t } = useLanguage();
  return (
    <section
      id="delivery"
      aria-labelledby="delivery-heading"
      className="py-16 sm:py-20 bg-cream border-t border-line scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
          <div className="max-w-xl">
            <p className="text-xs tracking-widest text-jute-dark font-medium mb-2">
              {t.delivery.kicker}
            </p>
            <h2
              id="delivery-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal leading-tight"
            >
              {t.delivery.heading}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-ink-muted max-w-sm">
            Delivery charge depends on parcel size and weight (mirrors &amp;
            swings need extra protective packaging) and is confirmed in your
            order message.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {DELIVERY_ZONES.map((zone) => {
            const isDhaka = zone.id === 'Inside Dhaka';
            return (
              <div
                key={zone.id}
                className="bg-linen border border-line rounded-xl p-6 sm:p-7 flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-4 border-b border-line/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-md bg-brand-soft text-brand flex items-center justify-center shrink-0">
                      <MapPin className="w-[18px] h-[18px]" strokeWidth={1.7} />
                    </div>
                    <div>
                      <h3 className="font-serif text-2xl font-semibold text-charcoal leading-none">
                        {zone.label}
                      </h3>
                      <p className="text-xs text-ink-muted mt-1">
                        {isDhaka
                          ? 'Dhaka Metro & surrounding areas'
                          : 'All 64 districts nationwide'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-brand whitespace-nowrap">
                    COD Available
                  </span>
                </div>

                <dl className="space-y-3 text-sm">
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-jute-dark shrink-0 mt-0.5" />
                    <div>
                      <dt className="font-medium text-charcoal">Estimated Transit</dt>
                      <dd className="text-ink-muted">{zone.eta}</dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <PackageCheck className="w-4 h-4 text-jute-dark shrink-0 mt-0.5" />
                    <div>
                      <dt className="font-medium text-charcoal">Courier &amp; Payment</dt>
                      <dd className="text-ink-muted">{zone.courier}</dd>
                    </div>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-5 border-t border-line/80 text-xs sm:text-sm text-ink-muted">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand shrink-0" />
            <span>
              Check your parcel carefully in front of the delivery rider before
              confirming payment.
            </span>
          </div>
          <p className="whitespace-nowrap shrink-0 font-medium text-charcoal">
            Delivery fee confirmed on message
          </p>
        </div>
      </div>
    </section>
  );
};

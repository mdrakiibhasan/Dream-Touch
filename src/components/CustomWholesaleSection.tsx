import React, { useState } from 'react';
import { Check, Copy, MessageCircle, Send } from 'lucide-react';
import { BRAND, CORD_COLORS, DELIVERY_ZONES, DeliveryZone, PRODUCTS } from '../data/products';

interface CustomWholesaleSectionProps {
  onNotify: (message: string) => void;
}

interface InquiryFormState {
  name: string;
  phone: string;
  orderMode: 'Custom Order' | 'Wholesale Bulk';
  deliveryZone: DeliveryZone;
  productType: string;
  details: string;
}

export const CustomWholesaleSection: React.FC<CustomWholesaleSectionProps> = ({
  onNotify,
}) => {
  const [form, setForm] = useState<InquiryFormState>({
    name: '',
    phone: '',
    orderMode: 'Custom Order',
    deliveryZone: 'Inside Dhaka',
    productType: 'Macrame Hanging Shelf',
    details: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const buildMessage = (state: InquiryFormState) => {
    return [
      `Hello Dream Touch! New ${state.orderMode} Inquiry:`,
      `• Name: ${state.name.trim()}`,
      `• Phone: ${state.phone.trim()}`,
      `• Delivery Area: ${state.deliveryZone}`,
      `• Product Type: ${state.productType}`,
      `• Details: ${state.details.trim()}`,
      'Please share pricing, delivery charge, and production time. Thank you!',
    ].join('\n');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.details.trim()) {
      setError('Please enter your name, phone number, and order details.');
      return;
    }
    setError(null);
    const compiled = buildMessage(form);
    setSubmittedMessage(compiled);
    setCopied(false);
    onNotify('Inquiry ready — copy or send it directly via Facebook or WhatsApp.');
  };

  const handleCopy = async () => {
    if (!submittedMessage) return;
    try {
      await navigator.clipboard.writeText(submittedMessage);
      setCopied(true);
      onNotify('Inquiry copied to clipboard. Paste it in Messenger!');
    } catch {
      onNotify('Select and copy the message text below.');
    }
  };

  return (
    <section
      id="custom-orders"
      className="py-20 sm:py-24 bg-sand/45 border-t border-b border-line"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-stretch">
          {/* Left column: Custom Order & Wholesale overview */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-xs tracking-widest text-jute-dark font-medium mb-3">
                Bespoke Studio · Bangladesh
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal leading-[1.15] mb-5">
                Custom Orders &amp; Bulk Wholesale
              </h2>
              <p className="text-[15px] leading-relaxed text-ink-muted max-w-md mb-10">
                Every piece at Dream Touch is knotted by hand to fit your space.
                Whether you need a single custom shelf for your balcony or a
                coordinated wholesale run for your boutique, cafe, or event, we
                weave it directly to order.
              </p>

              <div className="space-y-8 border-t border-line pt-8">
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-charcoal mb-2">
                    01. Custom Size &amp; Color
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    Share your wall measurements, shelf tier count, pot diameter,
                    or preferred cord shade. We craft bespoke lengths and colour
                    pairings with regular photo updates before dispatch.
                  </p>
                </div>

                <div id="wholesale" className="border-t border-line/70 pt-6 scroll-mt-24">
                  <h3 className="font-serif text-2xl font-semibold text-charcoal mb-2">
                    02. Wholesale &amp; Bulk Supply
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    Special maker pricing for home decor shops, resorts,
                    restaurants, corporate gift boxes, and wedding return favors.
                    Low starting quantities with dependable nationwide delivery.
                  </p>
                </div>
              </div>
            </div>

            {/* Quiet cord palette showcase */}
            <div className="mt-10 pt-6 border-t border-line">
              <p className="text-xs font-medium text-ink-muted mb-3">
                Popular Cotton &amp; Jute Shades
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
                {CORD_COLORS.slice(0, 5).map((swatch) => (
                  <div key={swatch.name} className="inline-flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full border border-charcoal/15 shrink-0"
                      style={{ background: swatch.hex }}
                      aria-hidden="true"
                    />
                    <span className="text-xs text-ink-muted">{swatch.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right column: Clean Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="h-full bg-linen border border-line rounded-xl p-6 sm:p-9 shadow-[0_10px_30px_-20px_rgba(38,34,30,0.2)] flex flex-col justify-center">
              {submittedMessage ? (
                <div className="animate-fade-in">
                  <div className="inline-flex items-center gap-2 text-brand text-sm font-semibold mb-2">
                    <Check className="w-4 h-4" />
                    <span>Inquiry Summary Prepared</span>
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal mb-2">
                    Ready to Send to Dream Touch
                  </h3>
                  <p className="text-sm text-ink-muted mb-5">
                    Copy your inquiry details and send them straight to our
                    Facebook Messenger page or WhatsApp for a personalised price
                    quote.
                  </p>

                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-charcoal bg-cream border border-line rounded-lg p-4 mb-6">
                    {submittedMessage}
                  </pre>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-charcoal text-linen text-sm font-medium hover:bg-charcoal/90 transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Copied Details</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy Details</span>
                        </>
                      )}
                    </button>

                    <a
                      href={BRAND.messengerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-brand text-linen text-sm font-medium hover:bg-brand-dark transition-colors whitespace-nowrap min-h-[42px]"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Open Messenger</span>
                    </a>

                    <a
                      href={BRAND.whatsappUrl(submittedMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-line bg-cream text-charcoal text-sm font-medium hover:border-jute transition-colors whitespace-nowrap min-h-[42px]"
                    >
                      <Send className="w-4 h-4 text-jute-dark" />
                      <span>WhatsApp</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedMessage(null);
                      setForm({
                        name: '',
                        phone: '',
                        orderMode: form.orderMode,
                        deliveryZone: form.deliveryZone,
                        productType: 'Macrame Hanging Shelf',
                        details: '',
                      });
                    }}
                    className="mt-6 text-sm font-medium text-ink-muted underline underline-offset-4 hover:text-charcoal cursor-pointer"
                  >
                    Submit another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                    <h3 className="font-serif text-2xl font-semibold text-charcoal">
                      Request a Custom Quote
                    </h3>

                    <div
                      role="radiogroup"
                      aria-label="Order Type"
                      className="inline-flex p-1 bg-cream border border-line rounded-lg"
                    >
                      {(['Custom Order', 'Wholesale Bulk'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          role="radio"
                          aria-checked={form.orderMode === mode}
                          onClick={() => setForm({ ...form, orderMode: mode })}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                            form.orderMode === mode
                              ? 'bg-charcoal text-linen'
                              : 'text-ink-muted hover:text-charcoal'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="inquiry-name"
                        className="block text-xs font-medium text-charcoal mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="inquiry-name"
                        type="text"
                        required
                        placeholder="e.g., Nusrat Jahan"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-md border border-line bg-cream/60 text-sm text-charcoal placeholder:text-ink-muted/60 focus:border-brand focus:bg-linen transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-phone"
                        className="block text-xs font-medium text-charcoal mb-1.5"
                      >
                        Phone / WhatsApp Number *
                      </label>
                      <input
                        id="inquiry-phone"
                        type="tel"
                        required
                        placeholder="01XXXXXXXXX"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-md border border-line bg-cream/60 text-sm text-charcoal placeholder:text-ink-muted/60 focus:border-brand focus:bg-linen transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="inquiry-product"
                        className="block text-xs font-medium text-charcoal mb-1.5"
                      >
                        Product Type
                      </label>
                      <select
                        id="inquiry-product"
                        value={form.productType}
                        onChange={(e) =>
                          setForm({ ...form, productType: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-md border border-line bg-cream/60 text-sm text-charcoal focus:border-brand focus:bg-linen transition-colors"
                      >
                        {PRODUCTS.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name} ({p.bengaliName})
                          </option>
                        ))}
                        <option value="Custom Design / Multiple Items">
                          Custom Design / Multiple Items
                        </option>
                      </select>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-charcoal mb-1.5">
                        Delivery Area
                      </span>
                      <div
                        role="radiogroup"
                        aria-label="Delivery Area"
                        className="grid grid-cols-2 gap-1.5 p-1 bg-cream border border-line rounded-md h-[42px]"
                      >
                        {DELIVERY_ZONES.map((zone) => (
                          <button
                            key={zone.id}
                            type="button"
                            role="radio"
                            aria-checked={form.deliveryZone === zone.id}
                            onClick={() =>
                              setForm({ ...form, deliveryZone: zone.id })
                            }
                            className={`text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                              form.deliveryZone === zone.id
                                ? 'bg-brand text-linen'
                                : 'text-ink-muted hover:text-charcoal'
                            }`}
                          >
                            {zone.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-details"
                      className="block text-xs font-medium text-charcoal mb-1.5"
                    >
                      Message / Size, Color &amp; Quantity Details *
                    </label>
                    <textarea
                      id="inquiry-details"
                      rows={4}
                      required
                      placeholder={
                        form.orderMode === 'Wholesale Bulk'
                          ? 'Share approximate quantity, assortment, event/shop deadline, and delivery district...'
                          : 'Share preferred dimensions, cord shade, number of pieces, and delivery district...'
                      }
                      value={form.details}
                      onChange={(e) => setForm({ ...form, details: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-md border border-line bg-cream/60 text-sm text-charcoal placeholder:text-ink-muted/60 focus:border-brand focus:bg-linen transition-colors resize-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-brand-dark">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <p className="text-xs text-ink-muted">
                      Replies directly via Facebook Messenger or WhatsApp.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-md bg-brand text-linen text-sm font-medium hover:bg-brand-dark transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
                    >
                      <span>Prepare Inquiry</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

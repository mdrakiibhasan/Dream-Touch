import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  Send,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  BRAND,
  CORD_COLORS,
  DELIVERY_ZONES,
  DeliveryZone,
  Product,
  formatSingleInquiryMessage,
} from '../data/products';
import { ProductMedia } from './ProductMedia';

interface OrderInquiryModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (payload: {
    product: Product;
    size: string;
    color: string;
    quantity: number;
  }) => void;
  onNotify: (message: string) => void;
}

function buildDimensionSummary(
  product: Product,
  values: Record<string, number>
): string {
  return product.dimensions
    .map((dim) => {
      const val = values[dim.key] ?? dim.defaultValue;
      return `${dim.label}: ${val} ${dim.unit}`;
    })
    .join(' × ');
}

function inchesToCm(inches: number): number {
  return Math.round(inches * 2.54);
}

type QuickTemplateId =
  | 'custom'
  | 'size-36'
  | 'match-wall'
  | 'wholesale-10'
  | 'urgent-dhaka';

interface QuickTemplate {
  id: QuickTemplateId;
  label: string;
  buildText: (ctx: {
    productName: string;
    color: string;
    deliveryZone: DeliveryZone;
  }) => string;
}

const QUICK_TEMPLATES: QuickTemplate[] = [
  {
    id: 'custom',
    label: 'Full custom quote',
    buildText: () => '',
  },
  {
    id: 'size-36',
    label: 'Is this available in 36 inch?',
    buildText: ({ productName, color, deliveryZone }) =>
      `Hello Dream Touch! Is the ${productName} available in 36 inch (${color})? Please share the price, crafting timeline, and delivery charge for ${deliveryZone}. Thank you!`,
  },
  {
    id: 'match-wall',
    label: 'Match my wall color?',
    buildText: ({ productName }) =>
      `Hello Dream Touch! Can you craft the ${productName} in a custom cord shade to match my wall color? I can share a room photo here on Messenger. Please let me know the price and lead time!`,
  },
  {
    id: 'wholesale-10',
    label: 'Wholesale price for 10+ pcs?',
    buildText: ({ productName, color }) =>
      `Hello Dream Touch! I would like to inquire about wholesale pricing and production time for 10+ pcs of ${productName} (preferred shade: ${color}). Thank you!`,
  },
  {
    id: 'urgent-dhaka',
    label: 'Urgent delivery inside Dhaka?',
    buildText: ({ productName, color }) =>
      `Hello Dream Touch! Is urgent delivery inside Dhaka available for the ${productName} (${color}) with Cash on Delivery? Please share the earliest possible delivery date and price.`,
  },
];

export const OrderInquiryModal: React.FC<OrderInquiryModalProps> = ({
  product,
  onClose,
  onAddToBag,
  onNotify,
}) => {
  const [size, setSize] = useState('');
  const [dimValues, setDimValues] = useState<Record<string, number>>({});
  const [selectedColorName, setSelectedColorName] = useState(CORD_COLORS[0].name);
  const [customHex, setCustomHex] = useState('#6C5CE7');
  const [quantity, setQuantity] = useState(1);
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('Inside Dhaka');
  const [note, setNote] = useState('');
  const [activeTemplateId, setActiveTemplateId] = useState<QuickTemplateId>('custom');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!product) return;
    const defaults: Record<string, number> = {};
    product.dimensions.forEach((dim) => {
      defaults[dim.key] = dim.defaultValue;
    });
    const firstPreset = product.sizeOptions[0];
    if (product.sizePresets && product.sizePresets[firstPreset]) {
      Object.assign(defaults, product.sizePresets[firstPreset]);
    }
    setSize(firstPreset);
    setDimValues(defaults);
    setSelectedColorName(CORD_COLORS[0].name);
    setCustomHex('#6C5CE7');
    setQuantity(1);
    setDeliveryZone('Inside Dhaka');
    setNote('');
    setActiveTemplateId('custom');
    setCopied(false);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  const activeSwatch = useMemo(
    () => CORD_COLORS.find((c) => c.name === selectedColorName) ?? CORD_COLORS[0],
    [selectedColorName]
  );

  const effectiveColorHex =
    selectedColorName === 'Custom Dye' ? customHex : activeSwatch.hex;

  const effectiveColorLabel =
    selectedColorName === 'Custom Dye'
      ? `Custom Dye (${customHex.toUpperCase()})`
      : selectedColorName;

  if (!product) return null;

  const dimensionSummary = buildDimensionSummary(product, dimValues);
  const fullSizeLabel = `${size} (${dimensionSummary})`;

  const customInquiryText = formatSingleInquiryMessage({
    productName: product.name,
    size: fullSizeLabel,
    color: effectiveColorLabel,
    quantity,
    deliveryZone,
    note,
  });

  const activeTemplate = QUICK_TEMPLATES.find((t) => t.id === activeTemplateId);
  const inquiryText =
    activeTemplateId === 'custom' || !activeTemplate
      ? customInquiryText
      : activeTemplate.buildText({
          productName: product.name,
          color: effectiveColorLabel,
          deliveryZone,
        });

  const handleSelectTemplate = async (template: QuickTemplate) => {
    setActiveTemplateId(template.id);
    const nextText =
      template.id === 'custom'
        ? customInquiryText
        : template.buildText({
            productName: product.name,
            color: effectiveColorLabel,
            deliveryZone,
          });
    try {
      await navigator.clipboard.writeText(nextText);
      setCopied(true);
      onNotify(
        template.id === 'custom'
          ? 'Custom quote message copied for Messenger!'
          : `Copied "${template.label}" — ready to paste in Messenger!`
      );
    } catch {
      setCopied(false);
      onNotify('Template selected — tap Copy details to copy.');
    }
  };

  const handleSelectPreset = (option: string) => {
    setSize(option);
    if (product.sizePresets && product.sizePresets[option]) {
      setDimValues((prev) => ({
        ...prev,
        ...product.sizePresets![option],
      }));
    }
    setActiveTemplateId('custom');
    setCopied(false);
  };

  const handleSliderChange = (key: string, nextValue: number) => {
    setDimValues((prev) => ({ ...prev, [key]: nextValue }));
    const customLabel =
      product.sizeOptions.find((opt) => opt.toLowerCase().includes('custom')) ??
      'Custom Size';
    setSize(customLabel);
    setActiveTemplateId('custom');
    setCopied(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inquiryText);
      setCopied(true);
      onNotify('Order details copied. Paste into Facebook Messenger!');
    } catch {
      onNotify('Please copy the text from the message preview.');
    }
  };

  const handleMessengerClick = async () => {
    try {
      await navigator.clipboard.writeText(inquiryText);
      onNotify('Order details copied — paste in Dream Touch Messenger.');
    } catch {
      // Proceed straight to Messenger even if clipboard access is blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-footer/60 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-linen border border-line rounded-xl shadow-[0_24px_60px_-20px_rgba(17,14,36,0.48)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inquiry modal"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-9 h-9 rounded-full bg-cream/95 border border-line text-charcoal hover:bg-sand transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left: Product Media + Live Custom Build Preview Strip */}
          <div className="md:col-span-5 bg-sand/40 flex flex-col border-b md:border-b-0 md:border-r border-line">
            <div className="aspect-[4/3] w-full overflow-hidden">
              <ProductMedia
                name={product.name}
                image={product.image}
                illustration={product.illustration}
              />
            </div>

            {/* Live Selected Cord & Dimension Spec Card */}
            <div className="px-5 py-4 bg-cream border-b border-line flex items-center gap-3.5">
              <div
                className="w-11 h-11 rounded-full border-2 border-linen shadow-[0_2px_8px_rgba(17,14,36,0.18)] shrink-0 transition-colors duration-200"
                style={{ background: effectiveColorHex }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-ink-muted">
                  Live Selection Preview
                </p>
                <p className="text-sm font-semibold text-charcoal truncate">
                  {effectiveColorLabel}
                </p>
                <p className="text-[11px] text-brand font-medium tabular-nums truncate">
                  {product.dimensions
                    .map((d) => `${dimValues[d.key] ?? d.defaultValue} ${d.unit}`)
                    .join(' · ')}
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs text-ink-muted mb-1">
                  {product.category} <span aria-hidden="true">·</span> {product.bengaliName}
                </p>
                <h2
                  id="inquiry-modal-title"
                  className="font-serif text-2xl font-semibold text-charcoal leading-tight mb-2"
                >
                  {product.name}
                </h2>
                <p className="text-sm leading-relaxed text-ink-muted mb-3">
                  {product.description}
                </p>
                <p className="text-xs text-jute-dark font-medium">
                  {product.material}
                </p>
              </div>

              <p className="text-xs text-ink-muted border-t border-line/80 pt-3">
                Made to order in Bangladesh. Final quote reflects your exact
                dimensions, knot density, and cord dye.
              </p>
            </div>
          </div>

          {/* Right: Interactive Sliders, Live Color Swatches & Instant Inquiry Preview */}
          <div className="md:col-span-7 p-5 sm:p-7 space-y-5">
            <div className="pr-8">
              <p className="text-xs font-medium text-brand mb-1">
                Message for Price
              </p>
              <h3 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal mb-1.5">
                Customize &amp; Inquire
              </h3>
              <p className="text-xs text-ink-muted">
                1. Slide dimensions &amp; pick shade <span aria-hidden="true">→</span>{' '}
                2. Copy details <span aria-hidden="true">→</span> 3. Paste in Messenger
              </p>
            </div>

            {/* Size Preset Buttons */}
            <div>
              <span className="block text-xs font-medium text-charcoal mb-2">
                Quick Size Presets
              </span>
              <div className="grid grid-cols-2 gap-2">
                {product.sizeOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleSelectPreset(option)}
                    className={`px-3 py-2 rounded-md border text-xs font-medium text-left transition-colors cursor-pointer ${
                      size === option
                        ? 'border-brand bg-brand-soft text-charcoal'
                        : 'border-line bg-cream/60 text-ink-muted hover:border-jute hover:text-charcoal'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Dimension Sliders */}
            <div className="bg-cream/65 border border-line rounded-lg p-4 space-y-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-charcoal">
                <Ruler className="w-3.5 h-3.5 text-brand" />
                <span>Fine-Tune Dimensions</span>
              </div>

              {product.dimensions.map((dim) => {
                const value = dimValues[dim.key] ?? dim.defaultValue;
                const percent =
                  ((value - dim.min) / (dim.max - dim.min)) * 100;

                return (
                  <div key={dim.key} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <label
                        htmlFor={`slider-${dim.key}`}
                        className="text-xs font-medium text-charcoal"
                      >
                        {dim.label}
                      </label>
                      <span className="text-xs font-semibold text-brand tabular-nums">
                        {value} {dim.unit}
                        {dim.unit === 'in' && (
                          <span className="font-normal text-ink-muted ml-1">
                            ({inchesToCm(value)} cm)
                          </span>
                        )}
                      </span>
                    </div>

                    <input
                      id={`slider-${dim.key}`}
                      type="range"
                      min={dim.min}
                      max={dim.max}
                      step={dim.step}
                      value={value}
                      onChange={(e) =>
                        handleSliderChange(dim.key, Number(e.target.value))
                      }
                      className="dt-slider"
                      style={{
                        background: `linear-gradient(to right, #1800AD 0%, #1800AD ${percent}%, #DDD2C3 ${percent}%, #DDD2C3 100%)`,
                      }}
                    />

                    <div className="flex justify-between text-[11px] text-ink-muted tabular-nums">
                      <span>
                        {dim.min} {dim.unit}
                      </span>
                      <span>
                        {dim.max} {dim.unit}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Cord Color Swatch Selector */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-medium text-charcoal">
                  Live Cord Color Swatch
                </span>
                <span className="text-xs text-brand font-medium">
                  {activeSwatch.name} ·{' '}
                  <span className="font-normal text-ink-muted">
                    {activeSwatch.note}
                  </span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {CORD_COLORS.map((swatch) => {
                  const active = selectedColorName === swatch.name;
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      onClick={() => {
                        setSelectedColorName(swatch.name);
                        setCopied(false);
                      }}
                      title={`${swatch.name} — ${swatch.note}`}
                      aria-label={`${swatch.name} (${swatch.note})`}
                      aria-pressed={active}
                      className={`w-9 h-9 rounded-full border transition-transform cursor-pointer flex items-center justify-center ${
                        active
                          ? 'border-brand ring-2 ring-brand/30 scale-105'
                          : 'border-charcoal/20 hover:scale-105'
                      }`}
                      style={{ background: swatch.swatchBg }}
                    >
                      {active && (
                        <Check
                          className={`w-4 h-4 ${
                            swatch.name === 'Natural Cream'
                              ? 'text-charcoal'
                              : 'text-linen drop-shadow-xs'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}

                {selectedColorName === 'Custom Dye' && (
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-brand/40 bg-brand-soft/60 text-xs font-medium text-charcoal cursor-pointer">
                    <input
                      type="color"
                      aria-label="Choose custom cord hex color"
                      value={customHex}
                      onChange={(e) => {
                        setCustomHex(e.target.value);
                        setCopied(false);
                      }}
                      className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer p-0"
                    />
                    <span className="tabular-nums uppercase">{customHex}</span>
                  </label>
                )}
              </div>
            </div>

            {/* Quantity & Optional Note */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
              <div className="sm:col-span-4">
                <span className="block text-xs font-medium text-charcoal mb-2">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-line rounded-md bg-cream/60">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => {
                      setQuantity((q) => Math.max(1, q - 1));
                      setCopied(false);
                    }}
                    className="w-9 h-9 inline-flex items-center justify-center text-charcoal hover:bg-sand/70 transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-medium tabular-nums text-charcoal">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => {
                      setQuantity((q) => q + 1);
                      setCopied(false);
                    }}
                    className="w-9 h-9 inline-flex items-center justify-center text-charcoal hover:bg-sand/70 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="sm:col-span-8">
                <label
                  htmlFor="modal-custom-note"
                  className="block text-xs font-medium text-charcoal mb-2"
                >
                  Optional Note (wall color, delivery area)
                </label>
                <input
                  id="modal-custom-note"
                  type="text"
                  placeholder="e.g., Need in Mirpur, Dhaka by Friday"
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    setCopied(false);
                  }}
                  className="w-full px-3 py-2 rounded-md border border-line bg-cream/60 text-sm text-charcoal placeholder:text-ink-muted/60 focus:border-brand focus:bg-linen transition-colors"
                />
              </div>
            </div>

            {/* Delivery Area Selector */}
            <div>
              <span className="block text-xs font-medium text-charcoal mb-2">
                Delivery Area
              </span>
              <div
                role="radiogroup"
                aria-label="Delivery Area"
                className="grid grid-cols-2 gap-2"
              >
                {DELIVERY_ZONES.map((zone) => {
                  const active = deliveryZone === zone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setDeliveryZone(zone.id);
                        setCopied(false);
                      }}
                      className={`px-3 py-2 rounded-md border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-brand bg-brand-soft/80 text-charcoal'
                          : 'border-line bg-cream/60 text-ink-muted hover:border-jute'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{zone.label}</span>
                      <span className="block text-[11px] opacity-80">{zone.eta}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Inquiry Template Selector (one-click Messenger copy) */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-medium text-charcoal">
                  Quick Inquiry Template
                </span>
                <span className="text-[11px] text-ink-muted">
                  Click any preset to copy instantly
                </span>
              </div>
              <div
                role="radiogroup"
                aria-label="Quick Inquiry Template"
                className="flex flex-wrap gap-1.5"
              >
                {QUICK_TEMPLATES.map((template) => {
                  const isActive = activeTemplateId === template.id;
                  return (
                    <button
                      key={template.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => handleSelectTemplate(template)}
                      className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'border-brand bg-brand-soft text-brand'
                          : 'border-line bg-cream/60 text-ink-muted hover:border-brand/40 hover:text-charcoal'
                      }`}
                    >
                      {template.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Inquiry Message Preview */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-ink-muted">
                  Live inquiry message (updates instantly)
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-brand hover:text-brand-dark cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy details</span>
                    </>
                  )}
                </button>
              </div>
              <pre
                aria-live="polite"
                className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-charcoal bg-cream border border-line rounded-lg p-3 max-h-32 overflow-y-auto"
              >
                {inquiryText}
              </pre>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={BRAND.messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleMessengerClick}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-brand text-linen text-sm font-medium hover:bg-brand-dark transition-colors whitespace-nowrap min-h-[42px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order via Messenger</span>
              </a>

              <a
                href={BRAND.whatsappUrl(inquiryText)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-line bg-cream text-charcoal text-sm font-medium hover:border-jute transition-colors whitespace-nowrap min-h-[42px]"
              >
                <Send className="w-4 h-4 text-jute-dark" />
                <span>WhatsApp</span>
              </a>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToBag({
                  product,
                  size: fullSizeLabel,
                  color: effectiveColorLabel,
                  quantity,
                });
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-charcoal text-linen text-sm font-medium hover:bg-charcoal/90 transition-colors cursor-pointer whitespace-nowrap min-h-[42px]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Inquiry Bag</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

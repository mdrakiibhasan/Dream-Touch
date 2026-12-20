import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  BRAND,
  BagItem,
  DELIVERY_ZONES,
  DeliveryZone,
  formatBagInquiryMessage,
} from '../data/products';
import { ProductMedia } from './ProductMedia';

interface InquiryBagDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearAll: () => void;
  onNotify: (message: string) => void;
}

export const InquiryBagDrawer: React.FC<InquiryBagDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearAll,
  onNotify,
}) => {
  const [copied, setCopied] = useState(false);
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('Inside Dhaka');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const compiledMessage =
    items.length > 0
      ? formatBagInquiryMessage(items, { deliveryZone, customerName, phone })
      : '';

  const handleCopy = async () => {
    if (!compiledMessage) return;
    try {
      await navigator.clipboard.writeText(compiledMessage);
      setCopied(true);
      onNotify('Full inquiry list copied! Paste it in Facebook Messenger.');
    } catch {
      onNotify('Could not copy automatically — please try again.');
    }
  };

  const handleMessengerClick = async () => {
    if (!compiledMessage) return;
    try {
      await navigator.clipboard.writeText(compiledMessage);
      onNotify('Order list copied — paste in Dream Touch Messenger.');
    } catch {
      // Allow redirect to Messenger even if clipboard fails
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-charcoal/45 backdrop-blur-[1px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Inquiry Bag"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-linen border-l border-line shadow-2xl flex flex-col animate-drawer-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-line flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-charcoal leading-none">
              Inquiry Bag
            </h2>
            <p className="text-xs text-ink-muted mt-1 tabular-nums">
              {totalUnits} {totalUnits === 1 ? 'piece' : 'pieces'} selected · Message for pricing
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry bag"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-line bg-cream text-charcoal hover:bg-sand transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-jute mb-4" strokeWidth={1.4} />
              <h3 className="font-serif text-xl font-semibold text-charcoal mb-1.5">
                Your inquiry bag is empty
              </h3>
              <p className="text-sm text-ink-muted max-w-xs mb-6">
                Add handmade macrame or jute pieces to send one combined price
                inquiry on Facebook Messenger or WhatsApp.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-md bg-brand text-linen text-sm font-medium hover:bg-brand-dark transition-colors cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {items.map((item) => (
                <div key={item.key} className="py-4 first:pt-0 flex gap-4">
                  <div className="w-20 h-20 rounded-md overflow-hidden border border-line shrink-0 bg-sand/40">
                    <ProductMedia
                      name={item.name}
                      image={item.image}
                      illustration={item.illustration}
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-lg font-semibold text-charcoal leading-snug truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="text-ink-muted hover:text-brand transition-colors cursor-pointer p-0.5"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {item.size} <span aria-hidden="true">·</span> {item.color}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-line rounded-md bg-cream">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.name}`}
                          onClick={() => onUpdateQty(item.key, -1)}
                          className="w-7 h-7 inline-flex items-center justify-center text-charcoal hover:bg-sand/70 transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.name}`}
                          onClick={() => onUpdateQty(item.key, 1)}
                          className="w-7 h-7 inline-flex items-center justify-center text-charcoal hover:bg-sand/70 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-xs font-medium text-jute-dark">
                        Quote on message
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-4">
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-xs font-medium text-ink-muted hover:text-brand underline underline-offset-4 cursor-pointer"
                >
                  Clear all items
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-line bg-cream/75 space-y-3">
            {/* Quick Delivery Area + Optional Name/Phone */}
            <div className="space-y-2.5 pb-1">
              <div
                role="radiogroup"
                aria-label="Delivery Area"
                className="grid grid-cols-2 gap-1.5 p-1 bg-linen border border-line rounded-lg"
              >
                {DELIVERY_ZONES.map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    role="radio"
                    aria-checked={deliveryZone === zone.id}
                    onClick={() => setDeliveryZone(zone.id)}
                    className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      deliveryZone === zone.id
                        ? 'bg-brand text-linen'
                        : 'text-ink-muted hover:text-charcoal'
                    }`}
                  >
                    {zone.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Your name (optional)"
                  aria-label="Your name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="px-3 py-1.5 rounded-md border border-line bg-linen text-xs text-charcoal placeholder:text-ink-muted/65 focus:border-brand"
                />
                <input
                  type="tel"
                  placeholder="Phone (optional)"
                  aria-label="Your phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="px-3 py-1.5 rounded-md border border-line bg-linen text-xs text-charcoal placeholder:text-ink-muted/65 focus:border-brand"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-charcoal text-linen text-sm font-medium hover:bg-charcoal/90 transition-colors cursor-pointer min-h-[42px]"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copied Order Details</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Full Order List</span>
                </>
              )}
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={BRAND.messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleMessengerClick}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md bg-brand text-linen text-sm font-medium hover:bg-brand-dark transition-colors whitespace-nowrap min-h-[42px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Messenger</span>
              </a>

              <a
                href={BRAND.whatsappUrl(compiledMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md border border-line bg-linen text-charcoal text-sm font-medium hover:border-jute transition-colors whitespace-nowrap min-h-[42px]"
              >
                <Send className="w-4 h-4 text-jute-dark" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

import React, { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { BRAND } from '../data/products';

const DEFAULT_WA_MESSAGE =
  'Hello Dream Touch! I would like to ask about your handmade macrame & jute decor collection.';

/**
 * Compact bottom-right quick chat launcher for mobile and desktop shoppers
 * offering instant access to Facebook Messenger and WhatsApp.
 */
export const FloatingContactButton: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {open && (
        <div
          role="menu"
          aria-label="Quick chat options"
          className="bg-linen border border-line rounded-xl shadow-[0_18px_42px_-16px_rgba(17,14,36,0.38)] p-2 w-56 animate-modal-in"
        >
          <p className="px-3 pt-2 pb-1.5 text-[11px] font-medium text-ink-muted">
            Chat with Dream Touch
          </p>

          <a
            role="menuitem"
            href={BRAND.messengerUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-charcoal hover:bg-brand-soft hover:text-brand transition-colors"
          >
            <span className="w-8 h-8 rounded-full bg-brand text-linen flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4" />
            </span>
            <span className="leading-tight">
              <span className="block">Messenger</span>
              <span className="block text-[11px] font-normal text-ink-muted">
                Fastest for quotes
              </span>
            </span>
          </a>

          <a
            role="menuitem"
            href={BRAND.whatsappUrl(DEFAULT_WA_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-charcoal hover:bg-[#EBF6EE] hover:text-[#1F6A3A] transition-colors mt-0.5"
          >
            <span className="w-8 h-8 rounded-full bg-[#228B4E] text-white flex items-center justify-center shrink-0">
              <Send className="w-3.5 h-3.5" />
            </span>
            <span className="leading-tight">
              <span className="block">WhatsApp</span>
              <span className="block text-[11px] font-normal text-ink-muted">
                Send photos &amp; voice
              </span>
            </span>
          </a>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close quick chat menu' : 'Open quick chat menu'}
        className="inline-flex items-center gap-2 px-4 h-12 rounded-full bg-brand text-linen text-sm font-semibold shadow-[0_12px_28px_-8px_rgba(24,0,173,0.55)] hover:bg-brand-dark border border-white/15 transition-all cursor-pointer whitespace-nowrap"
      >
        {open ? (
          <>
            <X className="w-4 h-4" />
            <span>Close</span>
          </>
        ) : (
          <>
            <MessageCircle className="w-[18px] h-[18px]" />
            <span>Chat to Order</span>
          </>
        )}
      </button>
    </div>
  );
};

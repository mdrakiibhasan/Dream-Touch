import React, { useState } from 'react';
import { Globe, Menu, ShoppingBag, X } from 'lucide-react';
import { BRAND } from '../data/products';
import { useLanguage } from '../context/LanguageContext';

interface NavbarProps {
  bagCount: number;
  onOpenBag: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ bagCount, onOpenBag }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  const navLinks = [
    { label: t.nav.home, href: '#home' },
    { label: t.nav.shop, href: '#shop' },
    { label: t.nav.reviews, href: '#reviews' },
    { label: t.nav.track, href: '#track-order' },
    { label: t.nav.custom, href: '#custom-orders' },
  ];

  const toggleLanguage = () => setLang(lang === 'en' ? 'bn' : 'en');

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-line">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand logo emblem + single-line wordmark */}
        <a
          href="#home"
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
        >
          <img
            src={BRAND.logoImage}
            alt="Dream Touch logo"
            className="w-9 h-9 rounded-full object-cover shrink-0 ring-1 ring-brand/15"
          />
          <span className="font-serif text-2xl sm:text-[26px] font-semibold tracking-tight text-charcoal whitespace-nowrap shrink-0">
            {BRAND.name}
          </span>
        </a>

        {/* Zone 2: Clean single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-ink-muted"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-brand transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[1.5px] after:bg-brand hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Language switcher + Inquiry Bag + mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={lang === 'en' ? 'Switch language to Bengali' : 'Switch language to English'}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-md border border-line bg-linen text-charcoal text-xs font-semibold hover:border-brand/40 hover:bg-brand-soft/60 transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Globe className="w-3.5 h-3.5 text-brand" strokeWidth={1.8} />
            <span className={lang === 'en' ? 'text-brand' : 'text-ink-muted'}>EN</span>
            <span aria-hidden="true" className="text-line">/</span>
            <span className={lang === 'bn' ? 'text-brand' : 'text-ink-muted'}>বাং</span>
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open inquiry bag (${bagCount} items)`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-line bg-linen text-charcoal text-sm font-medium hover:border-brand/40 hover:bg-brand-soft/60 transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ShoppingBag className="w-4 h-4 text-brand" strokeWidth={1.8} />
            <span className="hidden sm:inline">{t.nav.bag}</span>
            <span className="tabular-nums text-xs font-semibold text-brand">
              ({bagCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-line bg-linen text-charcoal cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-line bg-linen px-5 py-3 animate-fade-in"
        >
          <div className="flex flex-col divide-y divide-line/60">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-base font-medium text-charcoal hover:text-brand transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};

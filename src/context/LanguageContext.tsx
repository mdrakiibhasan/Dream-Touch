import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ProductCategory } from '../data/products';

export type Language = 'en' | 'bn';

const LANG_STORAGE_KEY = 'dream_touch_lang_v1';

interface Translations {
  nav: {
    home: string;
    shop: string;
    reviews: string;
    custom: string;
    track: string;
    bag: string;
    admin: string;
  };
  hero: {
    kicker: string;
    subtitle: string;
    shopCta: string;
    fbCta: string;
  };
  shop: {
    kicker: string;
    heading: string;
    subtext: string;
    searchPlaceholder: string;
    savedOnly: string;
    showing: (shown: number, total: number) => string;
    emptyTitle: string;
    emptyHint: string;
    clearFilters: string;
    messageForPrice: string;
    inquireNow: string;
    outOfStock: string;
    saveToWishlist: string;
    removeFromWishlist: string;
  };
  categories: Record<ProductCategory, string>;
  trust: {
    handmadeTitle: string;
    handmadeDetail: string;
    customTitle: string;
    customDetail: string;
    wholesaleTitle: string;
    wholesaleDetail: string;
    codTitle: string;
    codDetail: string;
  };
  tracking: {
    kicker: string;
    heading: string;
    subtext: string;
    placeholder: string;
    button: string;
    hint: string;
    notFound: string;
    notFoundHint: string;
  };
  reviews: {
    kicker: string;
    heading: string;
    subtext: string;
    submitCta: string;
    moreFb: string;
  };
  delivery: {
    kicker: string;
    heading: string;
  };
  footer: {
    tagline: string;
    quickLinks: string;
    connectTitle: string;
    adminLink: string;
  };
}

const DICT: Record<Language, Translations> = {
  en: {
    nav: {
      home: 'Home',
      shop: 'Shop',
      reviews: 'Reviews',
      custom: 'Custom',
      track: 'Track',
      bag: 'Bag',
      admin: 'Admin',
    },
    hero: {
      kicker: 'Handcrafted in Bangladesh · Natural Cotton & Jute',
      subtitle:
        'Thoughtfully knotted wall shelves, plant hangers, flower mirrors, and jute table decor. Customised orders for your home and bulk wholesale available with Cash on Delivery nationwide.',
      shopCta: 'Shop Collection',
      fbCta: 'Order via Facebook',
    },
    shop: {
      kicker: 'Artisan Collection',
      heading: 'Crafted Piece by Piece',
      subtext:
        'Every item is made to order in your preferred size and cord shade. Select any piece to customize details and message us for current pricing.',
      searchPlaceholder: 'Search macrame, jute, mirror, swing...',
      savedOnly: 'Saved',
      showing: (shown, total) => `Showing ${shown} of ${total} designs`,
      emptyTitle: 'No matching designs found',
      emptyHint: 'Try clearing your search or switching categories.',
      clearFilters: 'Clear filters',
      messageForPrice: 'Message for Price',
      inquireNow: 'Inquire Now',
      outOfStock: 'Temporarily paused',
      saveToWishlist: 'Save to wishlist',
      removeFromWishlist: 'Remove from wishlist',
    },
    categories: {
      All: 'All',
      'Macrame Shelves': 'Macrame Shelves',
      'Plant Hangers': 'Plant Hangers',
      'Wall Mirrors & Swings': 'Wall Mirrors & Swings',
      Organizers: 'Organizers',
      'Jute & Table Decor': 'Jute & Table Decor',
    },
    trust: {
      handmadeTitle: '100% Handmade in Bangladesh',
      handmadeDetail: 'Knotted and braided by skilled local artisans using natural cotton and golden jute.',
      customTitle: 'Customised Size & Color',
      customDetail: 'Tailored dimensions, tiers, and cord shades crafted to match your exact room.',
      wholesaleTitle: 'Wholesale & Retail Available',
      wholesaleDetail: 'Single home pieces as well as bulk orders for boutiques, cafes, and gifting.',
      codTitle: 'Cash on Delivery (COD)',
      codDetail: 'Safe doorstep parcel delivery across Dhaka and all 64 districts of Bangladesh.',
    },
    tracking: {
      kicker: 'Crafting & Delivery Updates',
      heading: 'Track Your Order',
      subtext:
        'Enter your Dream Touch order reference code (e.g., DT-2041) to check handcrafting progress, packing status, and courier delivery updates.',
      placeholder: 'Enter order code (e.g., DT-2041)',
      button: 'Check Status',
      hint: 'Try sample code:',
      notFound: 'No matching order found',
      notFoundHint:
        'Double-check the order reference shared on Facebook Messenger, or message us directly for a live update.',
    },
    reviews: {
      kicker: 'Verified Buyer Homes · Bangladesh',
      heading: 'Styled by Our Customers',
      subtext:
        'Snapshots and feedback shared by homeowners across Dhaka, Chattogram, and Sylhet after receiving their custom macrame and jute pieces.',
      submitCta: 'Submit a Review',
      moreFb: 'Facebook Reviews',
    },
    delivery: {
      kicker: 'Delivery Across Bangladesh',
      heading: 'Inside Dhaka & Outside Dhaka',
    },
    footer: {
      tagline:
        'A Bangladeshi handmade decor studio crafting minimalist macrame shelves, plant hangers, wall mirrors, swings, and natural jute tableware. Custom sizes & wholesale welcome.',
      quickLinks: 'Quick Links',
      connectTitle: 'Order & Connect',
      adminLink: 'Admin Panel',
    },
  },
  bn: {
    nav: {
      home: 'হোম',
      shop: 'কালেকশন',
      reviews: 'রিভিউ',
      custom: 'কাস্টম',
      track: 'ট্র্যাক',
      bag: 'ব্যাগ',
      admin: 'অ্যাডমিন',
    },
    hero: {
      kicker: 'বাংলাদেশে হাতে তৈরি · প্রাকৃতিক সুতি ও পাট',
      subtitle:
        'যত্নে বোনা ওয়াল শেলফ, প্ল্যান্ট হ্যাঙ্গার, ফ্লাওয়ার মিরর ও পাটের টেবিল ডেকোর। আপনার ঘরের মাপমতো কাস্টম অর্ডার ও পাইকারি সরবরাহ—সারাদেশে ক্যাশ অন ডেলিভারি।',
      shopCta: 'কালেকশন দেখুন',
      fbCta: 'ফেসবুকে অর্ডার করুন',
    },
    shop: {
      kicker: 'হাতে তৈরি সংগ্রহ',
      heading: 'একটি একটি করে যত্নে গাঁথা',
      subtext:
        'প্রতিটি পণ্য আপনার পছন্দের মাপ ও রঙে অর্ডার অনুযায়ী তৈরি হয়। যেকোনো পণ্যে ক্লিক করে মাপ ও রঙ বেছে নিয়ে দামের জন্য মেসেজ করুন।',
      searchPlaceholder: 'ম্যাক্রামে, পাট, মিরর, দোলনা খুঁজুন...',
      savedOnly: 'পছন্দের তালিকা',
      showing: (shown, total) => `${total}টির মধ্যে ${shown}টি ডিজাইন দেখাচ্ছে`,
      emptyTitle: 'কোনো ডিজাইন পাওয়া যায়নি',
      emptyHint: 'সার্চ টেক্সট মুছে বা অন্য ক্যাটাগরি বেছে নিয়ে আবার চেষ্টা করুন।',
      clearFilters: 'ফিল্টার মুছুন',
      messageForPrice: 'দামের জন্য মেসেজ করুন',
      inquireNow: 'জানতে চাই',
      outOfStock: 'সাময়িক বন্ধ',
      saveToWishlist: 'পছন্দে সংরক্ষণ করুন',
      removeFromWishlist: 'পছন্দ থেকে সরান',
    },
    categories: {
      All: 'সবগুলো',
      'Macrame Shelves': 'ম্যাক্রামে শেলফ',
      'Plant Hangers': 'প্ল্যান্ট হ্যাঙ্গার',
      'Wall Mirrors & Swings': 'মিরর ও দোলনা',
      Organizers: 'অর্গানাইজার ও ব্যাগ',
      'Jute & Table Decor': 'পাট ও টেবিল ডেকোর',
    },
    trust: {
      handmadeTitle: '১০০% বাংলাদেশে হাতে তৈরি',
      handmadeDetail: 'দক্ষ কারিগরদের হাতে প্রাকৃতিক সুতি সুতা ও সোনালী পাট দিয়ে তৈরি।',
      customTitle: 'কাস্টম সাইজ ও রঙ',
      customDetail: 'আপনার রুমের মাপ ও দেয়ালের রঙের সাথে মিলিয়ে তৈরি করা হয়।',
      wholesaleTitle: 'পাইকারি ও খুচরা সুবিধা',
      wholesaleDetail: 'বাসার জন্য সিঙ্গেল পিস কিংবা বুটিক ও গিফটের জন্য পাইকারি অর্ডার।',
      codTitle: 'ক্যাশ অন ডেলিভারি (COD)',
      codDetail: 'ঢাকাসহ বাংলাদেশের ৬৪ জেলায় নিরাপদ হোম ডেলিভারি।',
    },
    tracking: {
      kicker: 'তৈরি ও ডেলিভারির আপডেট',
      heading: 'অর্ডার ট্র্যাক করুন',
      subtext:
        'আপনার অর্ডার কোড (যেমন: DT-2041) দিয়ে তৈরি, প্যাকিং ও কুরিয়ার ডেলিভারির সর্বশেষ অবস্থা দেখুন।',
      placeholder: 'অর্ডার কোড লিখুন (যেমন: DT-2041)',
      button: 'স্ট্যাটাস দেখুন',
      hint: 'নমুনা কোড:',
      notFound: 'কোনো অর্ডার পাওয়া যায়নি',
      notFoundHint:
        'ফেসবুক মেসেঞ্জারে দেওয়া অর্ডার কোডটি আবার মিলিয়ে নিন অথবা সরাসরি আমাদের মেসেজ করুন।',
    },
    reviews: {
      kicker: 'ক্রেতাদের ঘরের ছবি · বাংলাদেশ',
      heading: 'ক্রেতাদের ভালোবাসা ও মতামত',
      subtext:
        'ঢাকা, চট্টগ্রাম ও সিলেটসহ সারাদেশের ক্রেতাদের পাঠানো বাস্তব ছবি এবং অভিজ্ঞতা।',
      submitCta: 'রিভিউ লিখুন',
      moreFb: 'ফেসবুক রিভিউ',
    },
    delivery: {
      kicker: 'সারাদেশে ডেলিভারি',
      heading: 'ঢাকার ভেতরে ও বাইরে ডেলিভারি',
    },
    footer: {
      tagline:
        'বাংলাদেশি হ্যান্ডমেড ডেকোর স্টুডিও—ম্যাক্রামে শেলফ, প্ল্যান্ট হ্যাঙ্গার, ফ্লাওয়ার মিরর, দোলনা ও পাটের টেবিল ডেকোর। কাস্টম ও পাইকারি অর্ডার নেওয়া হয়।',
      quickLinks: 'দ্রুত লিংক',
      connectTitle: 'অর্ডার ও যোগাযোগ',
      adminLink: 'অ্যাডমিন প্যানেল',
    },
  },
};

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: DICT.en,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = lang === 'bn' ? 'bn' : 'en';
  }, [lang]);

  return (
    <LanguageContext.Provider
      value={{ lang, setLang: setLangState, t: DICT[lang] }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  return useContext(LanguageContext);
}

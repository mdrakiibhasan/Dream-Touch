import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ExternalLink,
  Link2,
  Loader2,
  LogIn,
  PenLine,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { BRAND, PRODUCTS, type Product } from '../data/products';
import { useLanguage } from '../context/LanguageContext';
import { PRIMARY_ADMIN_EMAIL, signInWithGoogle } from '../lib/firebase';
import {
  type StoreReview,
  deleteReviewDoc,
  submitCustomerReview,
} from '../lib/storeService';

interface DisplayReview {
  id: string;
  authorUid?: string;
  name: string;
  location: string;
  item: string;
  date: string;
  rating: number;
  quote: string;
  bengaliNote?: string;
  photo?: string;
  photoAlt?: string;
}

const STATIC_REVIEWS: DisplayReview[] = [
  {
    id: 'dhaka-farhana',
    name: 'Farhana Rahman',
    location: 'Dhanmondi, Dhaka',
    item: 'Custom Macrame Plant Hangers (Set of 2)',
    date: 'November 2026',
    rating: 5,
    quote:
      'Asked Dream Touch to extend the drop length to 42 inches for our narrow balcony rail. The cotton cords are remarkably thick and hold heavy clay pots without sagging. Cash on Delivery arrived right on time.',
    bengaliNote: 'বারান্দার মাপ অনুযায়ী একদম পারফেক্ট হয়েছে।',
    photo: '/src/assets/images/review_dhaka_balcony_1797772796157.jpg',
    photoAlt:
      'Custom cream macrame plant hangers holding terracotta pothos and fern pots on a sunlit balcony in Dhaka',
  },
  {
    id: 'chattogram-mehnaz',
    name: 'Mehnaz Chowdhury',
    location: 'Nasirabad, Chattogram',
    item: 'Flower Wall Mirror & Two-Tier Shelf',
    date: 'October 2026',
    rating: 5,
    quote:
      'Ordered the mirror with golden jute trim paired with a custom-width two-tier hanging shelf. The knotwork looks even sharper in person than in Messenger photos, and packaging kept the glass spotless all the way to Chattogram.',
    bengaliNote: 'ড্রয়িং রুমের পুরো লুকটাই বদলে গেছে।',
    photo: '/src/assets/images/review_chattogram_wall_1797772794542.jpg',
    photoAlt:
      'Handcrafted macrame flower wall mirror and two-tier hanging shelf styled above a wooden sideboard in Chattogram',
  },
  {
    id: 'sylhet-tasnim',
    name: 'Tasnim & Tanvir Ahmed',
    location: 'Zindabazar, Sylhet',
    item: 'Fringed Jute Placemats (Set of 6)',
    date: 'September 2026',
    rating: 5,
    quote:
      'We replaced our plastic mats with braided natural golden jute placemats for daily family meals. They sit completely flat, insulate hot ceramic dishes well, and every guest asks where we picked them up.',
    bengaliNote: 'খাবার টেবিলে খুব সুন্দর ন্যাচারাল ছোঁয়া এনেছে।',
    photo: '/src/assets/images/review_sylhet_dining_1797772797823.jpg',
    photoAlt:
      'Bangladeshi family dining table set with round braided fringed golden jute placemats in natural window light',
  },
];

interface TestimonialsSectionProps {
  user: User | null;
  firestoreReviews: StoreReview[];
  productOptions?: Product[];
  onReviewsChanged?: () => void;
  onNotify?: (message: string) => void;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  user,
  firestoreReviews,
  productOptions = PRODUCTS,
  onReviewsChanged,
  onNotify,
}) => {
  const { t } = useLanguage();
  const [activePhoto, setActivePhoto] = useState<DisplayReview | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [formOpen, setFormOpen] = useState(false);

  // Review form fields
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [item, setItem] = useState(productOptions[0]?.name || PRODUCTS[0].name);
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.displayName && !name) {
      setName(user.displayName);
    }
  }, [user, name]);

  useEffect(() => {
    if (!activePhoto && !formOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePhoto(null);
        setFormOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePhoto, formOpen]);

  const allReviews = useMemo<DisplayReview[]>(() => {
    const byId = new Map<string, DisplayReview>();
    // Firestore approved reviews first
    for (const r of firestoreReviews) {
      byId.set(r.id, {
        ...r,
        photoAlt: `${r.item} styled by ${r.name} in ${r.location}`,
      });
    }
    // Fill in static featured buyer photo reviews if not already seeded
    for (const s of STATIC_REVIEWS) {
      if (!byId.has(s.id)) {
        byId.set(s.id, s);
      }
    }
    return Array.from(byId.values());
  }, [firestoreReviews]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setFormError(null);
    try {
      await signInWithGoogle();
    } catch {
      setFormError('Google Sign-In was cancelled or blocked. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified) {
      setFormError('Please sign in with Google to submit a verified review.');
      return;
    }
    if (!name.trim() || !location.trim() || !quote.trim()) {
      setFormError('Please fill in your name, city/area, and review message.');
      return;
    }
    if (photoUrl.trim() && !photoUrl.trim().startsWith('https://')) {
      setFormError('Optional photo link must start with https://');
      return;
    }

    const isAdmin = user.email === PRIMARY_ADMIN_EMAIL;
    setSubmitting(true);
    setFormError(null);

    try {
      await submitCustomerReview({
        authorUid: user.uid,
        name: name.trim(),
        location: location.trim(),
        item,
        rating,
        quote: quote.trim(),
        photo: photoUrl.trim() || undefined,
        autoApprove: isAdmin,
      });

      setLocation('');
      setRating(5);
      setQuote('');
      setPhotoUrl('');
      setFormOpen(false);
      onReviewsChanged?.();
      onNotify?.(
        isAdmin
          ? 'Review published live.'
          : 'Thank you! Your review was submitted for approval.'
      );
    } catch {
      setFormError('Could not submit your review right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      await deleteReviewDoc(id);
      onReviewsChanged?.();
      onNotify?.('Review removed.');
    } catch {
      onNotify?.('Could not remove review. Please try again.');
    }
  };

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="py-20 sm:py-24 bg-linen border-t border-line scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <p className="text-xs tracking-widest text-jute-dark font-medium mb-2">
              {t.reviews.kicker}
            </p>
            <h2
              id="reviews-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal leading-tight mb-2"
            >
              {t.reviews.heading}
            </h2>
            <p className="text-[15px] text-ink-muted leading-relaxed">
              {t.reviews.subtext}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => {
                setFormError(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-brand text-linen text-sm font-medium hover:bg-brand-dark transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <PenLine className="w-4 h-4" />
              <span>{t.reviews.submitCta}</span>
            </button>

            <a
              href={BRAND.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal hover:text-brand transition-colors whitespace-nowrap underline underline-offset-4"
            >
              <span>{t.reviews.moreFb}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* 3-Column Customer Photo & Review Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {allReviews.map((review) => {
            const imgFailed = failedImages[review.id];
            const canDelete =
              user &&
              (user.email === PRIMARY_ADMIN_EMAIL ||
                (review.authorUid && review.authorUid === user.uid)) &&
              firestoreReviews.some((fr) => fr.id === review.id);

            return (
              <article
                key={review.id}
                className="group flex flex-col bg-cream/65 border border-line rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-18px_rgba(24,0,173,0.18)]"
              >
                {review.photo && !imgFailed ? (
                  <button
                    type="button"
                    onClick={() => setActivePhoto(review)}
                    aria-label={`Enlarge home photo from ${review.name} in ${review.location}`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-sand/50 cursor-pointer text-left"
                  >
                    <img
                      src={review.photo}
                      alt={review.photoAlt || review.item}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [review.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  </button>
                ) : (
                  <div className="woven-backdrop aspect-[4/3] w-full flex flex-col items-center justify-center p-6 text-center">
                    <span className="text-xs text-jute-dark font-medium mb-1">
                      Customer Note
                    </span>
                    <span className="font-serif text-2xl font-semibold text-charcoal max-w-[220px] leading-snug">
                      {review.item}
                    </span>
                  </div>
                )}

                <div className="flex-1 flex flex-col p-6">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="flex items-center gap-0.5 text-brand"
                        aria-hidden="true"
                      >
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-3.5 h-3.5 ${
                              idx < review.rating
                                ? 'fill-brand text-brand'
                                : 'text-line'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs font-medium text-ink-muted tabular-nums">
                        {review.rating.toFixed(1)} / 5
                      </span>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteReview(review.id)}
                        aria-label={`Remove review for ${review.item}`}
                        className="text-ink-muted hover:text-brand transition-colors cursor-pointer p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <blockquote className="text-[14.5px] leading-relaxed text-charcoal mb-2.5">
                    “{review.quote}”
                  </blockquote>

                  {review.bengaliNote && (
                    <p className="text-xs font-medium text-jute-dark mb-5">
                      “{review.bengaliNote}”
                    </p>
                  )}

                  <div className="mt-auto pt-4 border-t border-line/80 space-y-1">
                    <p className="font-serif text-lg font-semibold text-charcoal leading-tight">
                      {review.name}
                    </p>
                    <p className="text-xs text-ink-muted leading-snug">
                      <span>{review.location}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{review.date}</span>
                    </p>
                    <p className="text-xs text-brand font-medium">
                      Ordered: {review.item}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Submit Review Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-footer/65 backdrop-blur-xs animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-review-title"
          onClick={() => setFormOpen(false)}
        >
          <div
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-linen border border-line rounded-xl p-6 sm:p-7 shadow-2xl animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close review form"
              className="absolute top-4 right-4 w-9 h-9 inline-flex items-center justify-center rounded-full bg-cream border border-line text-charcoal hover:bg-sand transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <p className="text-xs font-medium text-brand mb-1">
              Share Your Space
            </p>
            <h3
              id="submit-review-title"
              className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal mb-2 pr-8"
            >
              {t.reviews.submitCta}
            </h3>
            <p className="text-xs text-ink-muted mb-5">
              Reviews are checked by our studio team before appearing publicly.
            </p>

            {!user || !user.emailVerified ? (
              <div className="bg-cream/80 border border-line rounded-lg p-6 text-center space-y-4">
                <p className="text-sm text-charcoal">
                  Sign in with Google to verify and submit your customer review.
                </p>
                {formError && (
                  <p role="alert" className="text-xs font-medium text-brand-dark">
                    {formError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => void handleSignIn()}
                  disabled={signingIn}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-brand text-linen text-sm font-medium hover:bg-brand-dark transition-colors cursor-pointer disabled:opacity-60"
                >
                  {signingIn ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <LogIn className="w-4 h-4" />
                  )}
                  <span>Continue with Google</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} noValidate className="space-y-4">
                <div>
                  <span className="block text-xs font-medium text-charcoal mb-1.5">
                    Your Rating
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        aria-label={`Rate ${value} out of 5 stars`}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            value <= rating
                              ? 'fill-brand text-brand'
                              : 'text-line'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-medium text-ink-muted tabular-nums">
                      {rating}.0 / 5
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="review-name"
                      className="block text-xs font-medium text-charcoal mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="review-name"
                      type="text"
                      required
                      placeholder="e.g., Sadia Islam"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 rounded-md border border-line bg-cream/60 text-sm text-charcoal placeholder:text-ink-muted/60 focus:border-brand focus:bg-linen"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="review-location"
                      className="block text-xs font-medium text-charcoal mb-1.5"
                    >
                      Area / City *
                    </label>
                    <input
                      id="review-location"
                      type="text"
                      required
                      placeholder="e.g., Uttara, Dhaka"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full px-3 py-2 rounded-md border border-line bg-cream/60 text-sm text-charcoal placeholder:text-ink-muted/60 focus:border-brand focus:bg-linen"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-item"
                    className="block text-xs font-medium text-charcoal mb-1.5"
                  >
                    Item Purchased
                  </label>
                  <select
                    id="review-item"
                    value={item}
                    onChange={(e) => setItem(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-line bg-cream/60 text-sm text-charcoal focus:border-brand focus:bg-linen"
                  >
                    {productOptions.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                    <option value="Custom Order Piece">Custom Order Piece</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="review-quote"
                    className="block text-xs font-medium text-charcoal mb-1.5"
                  >
                    Your Feedback *
                  </label>
                  <textarea
                    id="review-quote"
                    rows={3}
                    required
                    placeholder="Share quality, delivery experience, or how you styled it..."
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-line bg-cream/60 text-sm text-charcoal placeholder:text-ink-muted/60 focus:border-brand focus:bg-linen resize-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-photo-url"
                    className="block text-xs font-medium text-charcoal mb-1.5"
                  >
                    Home Photo Link (optional https:// URL)
                  </label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="review-photo-url"
                      type="url"
                      placeholder="https://..."
                      value={photoUrl}
                      onChange={(e) => setPhotoUrl(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-md border border-line bg-cream/60 text-sm text-charcoal placeholder:text-ink-muted/60 focus:border-brand focus:bg-linen"
                    />
                  </div>
                </div>

                {formError && (
                  <p role="alert" className="text-xs font-medium text-brand-dark">
                    {formError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="px-4 py-2 rounded-md border border-line bg-cream text-sm font-medium text-charcoal hover:bg-sand/60 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-md bg-brand text-linen text-sm font-medium hover:bg-brand-dark cursor-pointer transition-colors disabled:opacity-65"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Submit Review</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Lightbox Modal for Buyer Photos */}
      {activePhoto && activePhoto.photo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-footer/75 backdrop-blur-xs animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label={`Customer photo by ${activePhoto.name}`}
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-linen border border-line rounded-xl overflow-hidden shadow-2xl animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActivePhoto(null)}
              aria-label="Close photo preview"
              className="absolute top-3.5 right-3.5 z-10 w-9 h-9 inline-flex items-center justify-center rounded-full bg-cream/95 border border-line text-charcoal hover:bg-sand transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[4/3] w-full bg-sand/50 overflow-hidden">
              <img
                src={activePhoto.photo}
                alt={activePhoto.photoAlt || activePhoto.item}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <h3 className="font-serif text-2xl font-semibold text-charcoal">
                  {activePhoto.name}
                </h3>
                <p className="text-xs text-ink-muted">
                  {activePhoto.location} <span aria-hidden="true">·</span>{' '}
                  {activePhoto.date}
                </p>
              </div>
              <p className="text-xs font-medium text-brand mb-2">
                {activePhoto.item}
              </p>
              <p className="text-sm leading-relaxed text-ink-muted">
                “{activePhoto.quote}”
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

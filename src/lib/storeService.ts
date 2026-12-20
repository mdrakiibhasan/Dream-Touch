import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  OperationType,
  PRIMARY_ADMIN_EMAIL,
  db,
  handleFirestoreError,
} from './firebase';
import { PRODUCTS, type DimensionControl, type Product, type ProductCategory } from '../data/products';

export interface OrderRecord {
  ref: string;
  customerName: string;
  phone: string;
  item: string;
  specs: string;
  deliveryArea: string;
  courier: string;
  expectedDate: string;
  currentStep: number;
  statusNote: string;
  updatedAtLabel: string;
}

export interface PublicOrderStatus {
  ref: string;
  item: string;
  specs: string;
  deliveryArea: string;
  courier: string;
  expectedDate: string;
  currentStep: number;
  statusNote: string;
  updatedAtLabel: string;
}

export interface StoreReview {
  id: string;
  authorUid: string;
  name: string;
  location: string;
  item: string;
  date: string;
  rating: number;
  quote: string;
  bengaliNote?: string;
  photo?: string;
  approved: boolean;
}

export const ORDER_STAGE_LABELS = [
  'Order Confirmed',
  'Crafting by Hand',
  'Quality Check & Packing',
  'Handed to Courier',
  'Delivered',
] as const;

export const DEFAULT_DIMENSIONS_BY_CATEGORY: Record<
  Exclude<ProductCategory, 'All'>,
  DimensionControl[]
> = {
  'Macrame Shelves': [
    { key: 'width', label: 'Shelf Width', min: 10, max: 32, step: 1, defaultValue: 18, unit: 'in' },
    { key: 'drop', label: 'Total Drop Height', min: 18, max: 48, step: 1, defaultValue: 30, unit: 'in' },
  ],
  'Plant Hangers': [
    { key: 'drop', label: 'Hanging Drop Length', min: 20, max: 60, step: 1, defaultValue: 32, unit: 'in' },
    { key: 'pot', label: 'Pot Diameter Fit', min: 4, max: 12, step: 1, defaultValue: 7, unit: 'in' },
  ],
  'Wall Mirrors & Swings': [
    { key: 'outer', label: 'Outer Diameter', min: 14, max: 36, step: 1, defaultValue: 20, unit: 'in' },
    { key: 'glass', label: 'Inner Width', min: 6, max: 20, step: 1, defaultValue: 10, unit: 'in' },
  ],
  Organizers: [
    { key: 'width', label: 'Width', min: 8, max: 30, step: 1, defaultValue: 16, unit: 'in' },
    { key: 'height', label: 'Height', min: 10, max: 36, step: 1, defaultValue: 20, unit: 'in' },
  ],
  'Jute & Table Decor': [
    { key: 'diameter', label: 'Diameter', min: 10, max: 24, step: 1, defaultValue: 14, unit: 'in' },
    { key: 'pieces', label: 'Pieces per Set', min: 2, max: 12, step: 1, defaultValue: 4, unit: 'pcs' },
  ],
};

function clampStr(value: string | undefined, max: number): string {
  return (value ?? '').trim().slice(0, max);
}

function sanitizeSafeUrl(raw: string | undefined, max: number): string | undefined {
  const cleaned = clampStr(raw, max);
  if (!cleaned) return undefined;
  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) return cleaned;
  if (cleaned.startsWith('https://')) return cleaned;
  return undefined;
}

function formatFirestoreTimestamp(ts: unknown): string {
  if (ts && typeof ts === 'object' && 'toDate' in ts && typeof (ts as { toDate: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date }).toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }
  return 'Recently updated';
}

export function slugifyProductId(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || `product-${Date.now()}`;
}

export function normalizeOrderRef(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 32);
}

// ---------------------------------------------------------------------------
// Auth / Role Check
// ---------------------------------------------------------------------------
export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === PRIMARY_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------
export async function fetchPublicProducts(): Promise<(Product & { inStock?: boolean })[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const cat = data.category as Exclude<ProductCategory, 'All'>;
      const fallbackMeta = PRODUCTS.find((p) => p.id === d.id);
      return {
        id: d.id,
        name: String(data.name || ''),
        bengaliName: String(data.bengaliName || ''),
        category: cat,
        subtitle: String(data.subtitle || ''),
        description: String(data.description || ''),
        material: String(data.material || ''),
        sizeOptions: Array.isArray(data.sizeOptions) ? data.sizeOptions.map(String) : ['Standard'],
        dimensions: fallbackMeta?.dimensions ?? DEFAULT_DIMENSIONS_BY_CATEGORY[cat] ?? DEFAULT_DIMENSIONS_BY_CATEGORY['Organizers'],
        sizePresets: fallbackMeta?.sizePresets,
        tag: data.tag ? String(data.tag) : undefined,
        image: data.image ? String(data.image) : undefined,
        illustration:
          data.illustration === 'organizer' || data.illustration === 'bag'
            ? data.illustration
            : undefined,
        inStock: typeof data.inStock === 'boolean' ? data.inStock : true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProductDoc(input: {
  id?: string;
  name: string;
  bengaliName: string;
  category: Exclude<ProductCategory, 'All'>;
  subtitle: string;
  description: string;
  material: string;
  sizeOptions: string[];
  tag?: string;
  image?: string;
  illustration?: 'organizer' | 'bag';
  inStock: boolean;
  isNew: boolean;
}): Promise<string> {
  const id = (input.id && /^[a-zA-Z0-9_-]+$/.test(input.id))
    ? input.id
    : slugifyProductId(input.name);
  const path = `products/${id}`;
  const cleanSizes = input.sizeOptions
    .map((s) => clampStr(s, 60))
    .filter(Boolean)
    .slice(0, 6);
  if (cleanSizes.length === 0) cleanSizes.push('Custom Size');

  const payload: Record<string, unknown> = {
    name: clampStr(input.name, 120),
    bengaliName: clampStr(input.bengaliName, 120),
    category: input.category,
    subtitle: clampStr(input.subtitle, 180),
    description: clampStr(input.description, 600),
    material: clampStr(input.material, 160),
    sizeOptions: cleanSizes,
    inStock: Boolean(input.inStock),
    updatedAt: serverTimestamp(),
  };
  const tag = clampStr(input.tag, 40);
  if (tag) payload.tag = tag;
  const img = sanitizeSafeUrl(input.image, 400);
  if (img) payload.image = img;
  if (input.illustration) payload.illustration = input.illustration;

  try {
    if (input.isNew) {
      payload.createdAt = serverTimestamp();
      await setDoc(doc(db, 'products', id), payload);
    } else {
      await updateDoc(doc(db, 'products', id), payload);
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProductDoc(id: string): Promise<void> {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// Orders (Split Collection: private /orders + public PII-free /orderStatus)
// ---------------------------------------------------------------------------
export async function lookupPublicOrderStatus(rawRef: string): Promise<PublicOrderStatus | null> {
  const ref = normalizeOrderRef(rawRef);
  if (ref.length < 3) return null;
  const path = `orderStatus/${ref}`;
  try {
    const snap = await getDoc(doc(db, 'orderStatus', ref));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      ref: String(d.ref || ref),
      item: String(d.item || ''),
      specs: String(d.specs || ''),
      deliveryArea: String(d.deliveryArea || ''),
      courier: String(d.courier || ''),
      expectedDate: String(d.expectedDate || ''),
      currentStep: typeof d.currentStep === 'number' ? d.currentStep : 0,
      statusNote: String(d.statusNote || ''),
      updatedAtLabel: formatFirestoreTimestamp(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAdminOrders(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          ref: String(data.ref || d.id),
          customerName: String(data.customerName || ''),
          phone: String(data.phone || ''),
          item: String(data.item || ''),
          specs: String(data.specs || ''),
          deliveryArea: String(data.deliveryArea || ''),
          courier: String(data.courier || ''),
          expectedDate: String(data.expectedDate || ''),
          currentStep: typeof data.currentStep === 'number' ? data.currentStep : 0,
          statusNote: String(data.statusNote || ''),
          updatedAtLabel: formatFirestoreTimestamp(data.updatedAt),
        };
      })
      .sort((a, b) => b.ref.localeCompare(a.ref));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveOrderAtomic(input: {
  ref: string;
  customerName: string;
  phone: string;
  item: string;
  specs: string;
  deliveryArea: string;
  courier: string;
  expectedDate: string;
  currentStep: number;
  statusNote?: string;
  isNew: boolean;
}): Promise<void> {
  const ref = normalizeOrderRef(input.ref);
  const step = Math.max(0, Math.min(4, Math.round(input.currentStep)));
  const statusNote = clampStr(input.statusNote, 300);

  const privatePayload: Record<string, unknown> = {
    customerName: clampStr(input.customerName, 100),
    phone: clampStr(input.phone, 24),
    item: clampStr(input.item, 140),
    specs: clampStr(input.specs, 240),
    deliveryArea: clampStr(input.deliveryArea, 120),
    courier: clampStr(input.courier, 120),
    expectedDate: clampStr(input.expectedDate, 80),
    currentStep: step,
    updatedAt: serverTimestamp(),
  };
  if (statusNote) privatePayload.statusNote = statusNote;

  const publicPayload: Record<string, unknown> = {
    item: clampStr(input.item, 140),
    specs: clampStr(input.specs, 240),
    deliveryArea: clampStr(input.deliveryArea, 120),
    courier: clampStr(input.courier, 120),
    expectedDate: clampStr(input.expectedDate, 80),
    currentStep: step,
    updatedAt: serverTimestamp(),
  };
  if (statusNote) publicPayload.statusNote = statusNote;

  try {
    const batch = writeBatch(db);
    const privRef = doc(db, 'orders', ref);
    const pubRef = doc(db, 'orderStatus', ref);
    if (input.isNew) {
      batch.set(privRef, { ...privatePayload, ref, createdAt: serverTimestamp() });
      batch.set(pubRef, { ...publicPayload, ref, createdAt: serverTimestamp() });
    } else {
      batch.update(privRef, privatePayload);
      batch.update(pubRef, publicPayload);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, input.isNew ? OperationType.CREATE : OperationType.UPDATE, `orders/${ref}`);
  }
}

export async function deleteOrderAtomic(ref: string): Promise<void> {
  const cleanRef = normalizeOrderRef(ref);
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'orders', cleanRef));
    batch.delete(doc(db, 'orderStatus', cleanRef));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${cleanRef}`);
  }
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------
export async function fetchApprovedReviews(): Promise<StoreReview[]> {
  const path = 'reviews';
  try {
    const q = query(
      collection(db, path),
      where('approved', '==', true),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorUid: String(data.authorUid || ''),
        name: String(data.name || ''),
        location: String(data.location || ''),
        item: String(data.item || ''),
        date: String(data.date || ''),
        rating: typeof data.rating === 'number' ? data.rating : 5,
        quote: String(data.quote || ''),
        bengaliNote: data.bengaliNote ? String(data.bengaliNote) : undefined,
        photo: data.photo ? String(data.photo) : undefined,
        approved: true,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminReviews(): Promise<StoreReview[]> {
  const path = 'reviews';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorUid: String(data.authorUid || ''),
        name: String(data.name || ''),
        location: String(data.location || ''),
        item: String(data.item || ''),
        date: String(data.date || ''),
        rating: typeof data.rating === 'number' ? data.rating : 5,
        quote: String(data.quote || ''),
        bengaliNote: data.bengaliNote ? String(data.bengaliNote) : undefined,
        photo: data.photo ? String(data.photo) : undefined,
        approved: Boolean(data.approved),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitCustomerReview(input: {
  authorUid: string;
  name: string;
  location: string;
  item: string;
  rating: number;
  quote: string;
  photo?: string;
  autoApprove?: boolean;
}): Promise<string> {
  const id = `rev-${Date.now()}`;
  const dateLabel = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const payload: Record<string, unknown> = {
    authorUid: input.authorUid,
    name: clampStr(input.name, 80),
    location: clampStr(input.location, 100),
    item: clampStr(input.item, 140),
    date: dateLabel,
    rating: Math.max(1, Math.min(5, Math.round(input.rating))),
    quote: clampStr(input.quote, 600),
    approved: Boolean(input.autoApprove),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const safePhoto = sanitizeSafeUrl(input.photo, 400);
  if (safePhoto) payload.photo = safePhoto;

  try {
    await setDoc(doc(db, 'reviews', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
  }
}

export async function setReviewApproval(id: string, approved: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'reviews', id), {
      approved: Boolean(approved),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${id}`);
  }
}

export async function deleteReviewDoc(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reviews', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Explicit One-Time Starter Seed (triggered ONLY by admin button click)
// ---------------------------------------------------------------------------
export async function seedStarterData(adminUid: string): Promise<{
  products: number;
  orders: number;
  reviews: number;
}> {
  const batch = writeBatch(db);

  // 1. Seed initial 7 products
  for (const product of PRODUCTS) {
    const payload: Record<string, unknown> = {
      name: product.name,
      bengaliName: product.bengaliName,
      category: product.category,
      subtitle: product.subtitle,
      description: product.description,
      material: product.material,
      sizeOptions: product.sizeOptions.slice(0, 6),
      inStock: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (product.tag) payload.tag = product.tag;
    if (product.image) payload.image = product.image;
    if (product.illustration) payload.illustration = product.illustration;
    batch.set(doc(db, 'products', product.id), payload);
  }

  // 2. Seed 3 starter orders (private + public mirror)
  const seedOrders = [
    {
      ref: 'DT-2041',
      customerName: 'Nusrat Jahan',
      phone: '01711-002041',
      item: 'Macrame Hanging Shelf',
      specs: 'Two Tier (18 in) · Natural Cream · Qty: 1',
      deliveryArea: 'Inside Dhaka (Mirpur)',
      courier: 'Direct Doorstep Rider · COD',
      expectedDate: 'Est. dispatch in 2 days',
      currentStep: 1,
      statusNote: 'Artisan is completing the diamond knotwork panel and fitting teak wood dowels.',
    },
    {
      ref: 'DT-2038',
      customerName: 'Mehnaz Chowdhury',
      phone: '01819-002038',
      item: 'Flower Wall Mirror',
      specs: '20 in Diameter · Golden Jute Trim · Qty: 1',
      deliveryArea: 'Outside Dhaka (Chattogram)',
      courier: 'Steadfast Courier · COD',
      expectedDate: 'Est. arrival tomorrow',
      currentStep: 3,
      statusNote: 'Double-cushioned mirror parcel has reached the Chattogram sorting hub.',
    },
    {
      ref: 'DT-2034',
      customerName: 'Tasnim Ahmed',
      phone: '01912-002034',
      item: 'Fringed Jute Placemats',
      specs: 'Set of 6 (14 in) · Golden Jute · Qty: 1',
      deliveryArea: 'Outside Dhaka (Sylhet)',
      courier: 'Pathao Parcel · COD Paid',
      expectedDate: 'Delivered on Dec 16',
      currentStep: 4,
      statusNote: 'Received and signed with Cash on Delivery confirmation.',
    },
  ];
  for (const order of seedOrders) {
    batch.set(doc(db, 'orders', order.ref), {
      ...order,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'orderStatus', order.ref), {
      ref: order.ref,
      item: order.item,
      specs: order.specs,
      deliveryArea: order.deliveryArea,
      courier: order.courier,
      expectedDate: order.expectedDate,
      currentStep: order.currentStep,
      statusNote: order.statusNote,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  // 3. Seed 3 starter approved buyer reviews
  const seedReviews = [
    {
      id: 'dhaka-farhana',
      authorUid: adminUid,
      name: 'Farhana Rahman',
      location: 'Dhanmondi, Dhaka',
      item: 'Custom Macrame Plant Hangers (Set of 2)',
      date: 'November 2026',
      rating: 5,
      quote:
        'Asked Dream Touch to extend the drop length to 42 inches for our narrow balcony rail. The cotton cords are remarkably thick and hold heavy clay pots without sagging. Cash on Delivery arrived right on time.',
      bengaliNote: 'বারান্দার মাপ অনুযায়ী একদম পারফেক্ট হয়েছে।',
      photo: '/src/assets/images/review_dhaka_balcony_1797772796157.jpg',
      approved: true,
    },
    {
      id: 'chattogram-mehnaz',
      authorUid: adminUid,
      name: 'Mehnaz Chowdhury',
      location: 'Nasirabad, Chattogram',
      item: 'Flower Wall Mirror & Two-Tier Shelf',
      date: 'October 2026',
      rating: 5,
      quote:
        'Ordered the mirror with golden jute trim paired with a custom-width two-tier hanging shelf. The knotwork looks even sharper in person than in Messenger photos, and packaging kept the glass spotless all the way to Chattogram.',
      bengaliNote: 'ড্রয়িং রুমের পুরো লুকটাই বদলে গেছে।',
      photo: '/src/assets/images/review_chattogram_wall_1797772794542.jpg',
      approved: true,
    },
    {
      id: 'sylhet-tasnim',
      authorUid: adminUid,
      name: 'Tasnim & Tanvir Ahmed',
      location: 'Zindabazar, Sylhet',
      item: 'Fringed Jute Placemats (Set of 6)',
      date: 'September 2026',
      rating: 5,
      quote:
        'We replaced our plastic mats with braided natural golden jute placemats for daily family meals. They sit completely flat, insulate hot ceramic dishes well, and every guest asks where we picked them up.',
      bengaliNote: 'খাবার টেবিলে খুব সুন্দর ন্যাচারাল ছোঁয়া এনেছে।',
      photo: '/src/assets/images/review_sylhet_dining_1797772797823.jpg',
      approved: true,
    },
  ];
  for (const rev of seedReviews) {
    batch.set(doc(db, 'reviews', rev.id), {
      ...rev,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return {
      products: PRODUCTS.length,
      orders: seedOrders.length,
      reviews: seedReviews.length,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seedStarterData');
  }
}

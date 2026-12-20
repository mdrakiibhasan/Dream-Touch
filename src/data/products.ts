export type ProductCategory =
  | 'All'
  | 'Macrame Shelves'
  | 'Plant Hangers'
  | 'Wall Mirrors & Swings'
  | 'Organizers'
  | 'Jute & Table Decor';

export interface DimensionControl {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit: 'in' | 'pcs';
}

export interface Product {
  id: string;
  name: string;
  bengaliName: string;
  category: Exclude<ProductCategory, 'All'>;
  subtitle: string;
  description: string;
  material: string;
  sizeOptions: string[];
  dimensions: DimensionControl[];
  sizePresets?: Record<string, Record<string, number>>;
  tag?: string;
  image?: string;
  illustration?: 'organizer' | 'bag';
}

export interface BagItem {
  key: string;
  productId: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  size: string;
  color: string;
  quantity: number;
  image?: string;
  illustration?: 'organizer' | 'bag';
}

export const BRAND = {
  name: 'Dream Touch',
  bengaliTagline: 'হাতের ছোঁয়ায় ঘরের নতুন রূপ',
  englishTagline: 'Handcrafted Macrame, Jute & Artisan Decor',
  facebookUrl: 'https://www.facebook.com/dreamtouch.hub',
  messengerUrl: 'https://m.me/dreamtouch.hub',
  facebookHandle: 'facebook.com/dreamtouch.hub',
  whatsappUrl: (message: string) =>
    `https://wa.me/?text=${encodeURIComponent(message)}`,
  logoImage: '/assets/aistudio/Dream_Touch_-_logo_55d1107c.png',
  coverImage: '/assets/aistudio/fb-page-cover_5db5e88e.png',
  heroImage: '/src/assets/images/hero_macrame_living_1797771931937.jpg',
};

export const CATEGORIES: ProductCategory[] = [
  'All',
  'Macrame Shelves',
  'Plant Hangers',
  'Wall Mirrors & Swings',
  'Organizers',
  'Jute & Table Decor',
];

export const CORD_COLORS = [
  { name: 'Natural Cream', hex: '#F0E6D6', swatchBg: '#F0E6D6', note: 'Unbleached cotton' },
  { name: 'Golden Jute', hex: '#C5A888', swatchBg: '#C5A888', note: 'Raw golden fiber' },
  { name: 'Royal Indigo', hex: '#1800AD', swatchBg: '#1800AD', note: 'Brand signature dye' },
  { name: 'Olive Sage', hex: '#7A8168', swatchBg: '#7A8168', note: 'Muted botanical green' },
  { name: 'Warm Clay', hex: '#B86B35', swatchBg: '#B86B35', note: 'Earth terracotta dye' },
  { name: 'Deep Charcoal', hex: '#242126', swatchBg: '#242126', note: 'Deep matte charcoal' },
  {
    name: 'Custom Dye',
    hex: '#6C5CE7',
    swatchBg: 'conic-gradient(from 90deg, #F0E6D6, #C5A888, #B86B35, #1800AD, #7A8168, #F0E6D6)',
    note: 'Pick any custom shade',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'macrame-hanging-shelf',
    name: 'Macrame Hanging Shelf',
    bengaliName: 'ম্যাক্রামে হ্যাঙ্গিং শেলফ',
    category: 'Macrame Shelves',
    subtitle: 'Two-tier teak wood & knotted cotton',
    description:
      'Hand-knotted from thick unbleached Bangladeshi cotton cord with smooth solid wood planks. Ideal for ceramics, small planters, candles, and reading corners.',
    material: '100% Cotton Cord · Solid Wood',
    sizeOptions: ['Single Tier (14 in)', 'Two Tier (18 in)', 'Three Tier (22 in)', 'Custom Size'],
    dimensions: [
      { key: 'width', label: 'Shelf Width', min: 10, max: 32, step: 1, defaultValue: 18, unit: 'in' },
      { key: 'drop', label: 'Total Drop Height', min: 18, max: 48, step: 1, defaultValue: 30, unit: 'in' },
    ],
    sizePresets: {
      'Single Tier (14 in)': { width: 14, drop: 24 },
      'Two Tier (18 in)': { width: 18, drop: 30 },
      'Three Tier (22 in)': { width: 22, drop: 40 },
    },
    tag: 'Bestseller',
    image: '/src/assets/images/product_macrame_shelf_1797771932050.jpg',
  },
  {
    id: 'macrame-plant-hanger',
    name: 'Macrame Plant Hanger',
    bengaliName: 'ম্যাক্রামে প্ল্যান্ট হ্যাঙ্গার',
    category: 'Plant Hangers',
    subtitle: 'Spiral knot cradle for hanging greenery',
    description:
      'Sturdy hand-twisted cotton hanger crafted to hold terracotta or ceramic pots up to 8 inches wide. Suits balconies, sunny windows, and living spaces.',
    material: 'Braided Cotton Cord · Wooden Bead',
    sizeOptions: ['Standard (32 in)', 'Long Drop (42 in)', 'Double Pot Tier', 'Custom Size'],
    dimensions: [
      { key: 'drop', label: 'Hanging Drop Length', min: 20, max: 60, step: 1, defaultValue: 32, unit: 'in' },
      { key: 'pot', label: 'Pot Diameter Fit', min: 4, max: 12, step: 1, defaultValue: 7, unit: 'in' },
    ],
    sizePresets: {
      'Standard (32 in)': { drop: 32, pot: 7 },
      'Long Drop (42 in)': { drop: 42, pot: 8 },
      'Double Pot Tier': { drop: 52, pot: 7 },
    },
    image: '/src/assets/images/product_plant_hanger_1797771932609.jpg',
  },
  {
    id: 'flower-wall-mirror',
    name: 'Flower Wall Mirror',
    bengaliName: 'ফ্লাওয়ার ওয়াল মিরর',
    category: 'Wall Mirrors & Swings',
    subtitle: 'Layered petal weave with golden jute rim',
    description:
      'Statement circular wall mirror framed in sculpted cotton petal knots and hand-braided natural jute trim. Softly combed fringe catches daylight beautifully.',
    material: 'Cotton Cord · Natural Jute · Glass',
    sizeOptions: ['16 in Outer Diameter', '20 in Outer Diameter', '24 in Outer Diameter', 'Custom Size'],
    dimensions: [
      { key: 'outer', label: 'Outer Diameter', min: 14, max: 34, step: 1, defaultValue: 20, unit: 'in' },
      { key: 'glass', label: 'Inner Mirror Glass', min: 6, max: 18, step: 1, defaultValue: 10, unit: 'in' },
    ],
    sizePresets: {
      '16 in Outer Diameter': { outer: 16, glass: 8 },
      '20 in Outer Diameter': { outer: 20, glass: 10 },
      '24 in Outer Diameter': { outer: 24, glass: 12 },
    },
    tag: 'Custom Favorite',
    image: '/src/assets/images/product_flower_mirror_1797771932760.jpg',
  },
  {
    id: 'woven-macrame-swing',
    name: 'Woven Macrame Swing',
    bengaliName: 'হাতে বোনা ম্যাক্রামে দোলনা',
    category: 'Wall Mirrors & Swings',
    subtitle: 'Heavy-duty hanging chair with fringe',
    description:
      'Generously woven hanging swing reinforced with thick braided suspension ropes and curved wooden armrests. Built for calm evenings indoors or on verandas.',
    material: 'Heavy Cotton Rope · Rattan & Wood',
    sizeOptions: ['Single Seater (32 in)', 'Wide Lounge (38 in)', 'With Linen Cushion', 'Custom Size'],
    dimensions: [
      { key: 'width', label: 'Seat Width', min: 26, max: 46, step: 1, defaultValue: 32, unit: 'in' },
      { key: 'rope', label: 'Suspension Rope Length', min: 48, max: 96, step: 2, defaultValue: 68, unit: 'in' },
    ],
    sizePresets: {
      'Single Seater (32 in)': { width: 32, rope: 68 },
      'Wide Lounge (38 in)': { width: 38, rope: 72 },
      'With Linen Cushion': { width: 36, rope: 72 },
    },
    tag: 'Made to Order',
    image: '/src/assets/images/product_macrame_swing_1797771932721.jpg',
  },
  {
    id: 'jewelry-scarf-organizer',
    name: 'Jewelry & Scarf Organizer',
    bengaliName: 'গহনা ও স্কার্ফ অর্গানাইজার',
    category: 'Organizers',
    subtitle: 'Wall-mounted rod with wooden rings & hooks',
    description:
      'Minimalist wall organizer combining diamond macrame backing with smooth wooden hanging rings for dupattas, scarves, earrings, and everyday keepsakes.',
    material: 'Cotton Cord · Beechwood Rings',
    sizeOptions: ['Compact (12 in)', 'Medium (18 in)', 'Wide (24 in)', 'Custom Size'],
    dimensions: [
      { key: 'width', label: 'Dowel Width', min: 10, max: 30, step: 1, defaultValue: 18, unit: 'in' },
      { key: 'height', label: 'Drop Height', min: 14, max: 36, step: 1, defaultValue: 22, unit: 'in' },
    ],
    sizePresets: {
      'Compact (12 in)': { width: 12, height: 18 },
      'Medium (18 in)': { width: 18, height: 22 },
      'Wide (24 in)': { width: 24, height: 28 },
    },
    illustration: 'organizer',
  },
  {
    id: 'fringed-jute-placemat',
    name: 'Fringed Jute Placemat',
    bengaliName: 'পাটের তৈরি প্লেটম্যাট',
    category: 'Jute & Table Decor',
    subtitle: 'Braided golden jute with soft tassel border',
    description:
      'Hand-stitched from eco-friendly Bangladeshi golden jute with neatly trimmed fringe. Heat-resistant and textured to ground dining tables and festive spreads.',
    material: '100% Natural Bangladeshi Jute',
    sizeOptions: ['Set of 2 (14 in)', 'Set of 4 (14 in)', 'Set of 6 (14 in)', 'Custom Table Set'],
    dimensions: [
      { key: 'diameter', label: 'Mat Diameter', min: 10, max: 20, step: 1, defaultValue: 14, unit: 'in' },
      { key: 'pieces', label: 'Mats per Set', min: 2, max: 12, step: 1, defaultValue: 4, unit: 'pcs' },
    ],
    sizePresets: {
      'Set of 2 (14 in)': { diameter: 14, pieces: 2 },
      'Set of 4 (14 in)': { diameter: 14, pieces: 4 },
      'Set of 6 (14 in)': { diameter: 14, pieces: 6 },
    },
    image: '/src/assets/images/product_jute_placemat_1797771933891.jpg',
  },
  {
    id: 'knotted-macrame-bag',
    name: 'Knotted Macrame Bag',
    bengaliName: 'হাতে গাঁথা ম্যাক্রামে ব্যাগ',
    category: 'Organizers',
    subtitle: 'Everyday tote woven in open lattice cord',
    description:
      'Lightweight yet durable hand-knotted shoulder tote with reinforced braided handles. Available unlined for breezy errands or paired with a cotton pouch.',
    material: 'Soft Twisted Cotton · Optional Lining',
    sizeOptions: ['Mini Crossbody', 'Standard Tote', 'Large Beach Tote', 'Custom Size'],
    dimensions: [
      { key: 'width', label: 'Bag Width', min: 8, max: 20, step: 1, defaultValue: 13, unit: 'in' },
      { key: 'height', label: 'Bag Height', min: 8, max: 22, step: 1, defaultValue: 15, unit: 'in' },
    ],
    sizePresets: {
      'Mini Crossbody': { width: 9, height: 10 },
      'Standard Tote': { width: 13, height: 15 },
      'Large Beach Tote': { width: 17, height: 19 },
    },
    illustration: 'bag',
  },
];

export const TRUST_ITEMS = [
  {
    id: 'handmade',
    title: '100% Handmade in Bangladesh',
    detail: 'Knotted and braided by skilled local artisans using natural cotton and golden jute.',
  },
  {
    id: 'custom',
    title: 'Customised Size & Color',
    detail: 'Tailored dimensions, tiers, and cord shades crafted to match your exact room.',
  },
  {
    id: 'wholesale',
    title: 'Wholesale & Retail Available',
    detail: 'Single home pieces as well as bulk orders for boutiques, cafes, and gifting.',
  },
  {
    id: 'cod',
    title: 'Cash on Delivery (COD)',
    detail: 'Safe doorstep parcel delivery across Dhaka and all 64 districts of Bangladesh.',
  },
];

export type DeliveryZone = 'Inside Dhaka' | 'Outside Dhaka';

export const DELIVERY_ZONES: {
  id: DeliveryZone;
  label: string;
  eta: string;
  courier: string;
}[] = [
  {
    id: 'Inside Dhaka',
    label: 'Inside Dhaka',
    eta: '1–2 working days after crafting',
    courier: 'Direct doorstep rider · Cash on Delivery',
  },
  {
    id: 'Outside Dhaka',
    label: 'Outside Dhaka',
    eta: '3–5 working days after crafting',
    courier: 'Steadfast / Pathao / Sundarban · COD available',
  },
];

export function formatSingleInquiryMessage(params: {
  productName: string;
  size: string;
  color: string;
  quantity: number;
  deliveryZone?: DeliveryZone;
  note?: string;
}): string {
  const lines = [
    'Hello Dream Touch! I would like to inquire about the price and availability for:',
    `• Product: ${params.productName}`,
    `• Size / Option: ${params.size}`,
    `• Cord Color: ${params.color}`,
    `• Quantity: ${params.quantity}`,
  ];
  if (params.deliveryZone) {
    lines.push(`• Delivery Area: ${params.deliveryZone}`);
  }
  if (params.note && params.note.trim()) {
    lines.push(`• Note: ${params.note.trim()}`);
  }
  lines.push('Please share the price, delivery charge, and crafting timeline. Thank you!');
  return lines.join('\n');
}

export function formatBagInquiryMessage(
  items: BagItem[],
  options?: { deliveryZone?: DeliveryZone; customerName?: string; phone?: string }
): string {
  const lines = [
    'Hello Dream Touch! I would like to inquire about prices for the following items:',
    '',
  ];
  items.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. ${item.name} — ${item.size} · ${item.color} (Qty: ${item.quantity})`
    );
  });
  lines.push('');
  if (options?.deliveryZone) {
    lines.push(`Delivery Area: ${options.deliveryZone}`);
  }
  if (options?.customerName && options.customerName.trim()) {
    lines.push(`Name: ${options.customerName.trim()}`);
  }
  if (options?.phone && options.phone.trim()) {
    lines.push(`Phone: ${options.phone.trim()}`);
  }
  lines.push('Please share pricing, delivery charge, and Cash on Delivery details. Thank you!');
  return lines.join('\n');
}

import { Product, Category, Brand, Order } from './types';

export const CATEGORIES: Category[] = [
  { id: '1', name: 'Medicine', iconName: 'Pill' },
  { id: '2', name: 'Wellness', iconName: 'HeartPulse' },
  { id: '3', name: 'Personal Care', iconName: 'Sparkles' },
  { id: '4', name: 'Supplements', iconName: 'Activity' },
  { id: '5', name: 'Baby Care', iconName: 'Baby' },
  { id: '6', name: 'Diabetes', iconName: 'Bones' },
];

export const BRANDS: Brand[] = [
  { id: '1', name: 'Square', logo: 'https://picsum.photos/seed/square/100/100' },
  { id: '2', name: 'Beximco', logo: 'https://picsum.photos/seed/beximco/100/100' },
  { id: '3', name: 'Renata', logo: 'https://picsum.photos/seed/renata/100/100' },
  { id: '4', name: 'Incepta', logo: 'https://picsum.photos/seed/incepta/100/100' },
  { id: '5', name: 'SK+F', logo: 'https://picsum.photos/seed/skf/100/100' },
  { id: '6', name: 'ACI', logo: 'https://picsum.photos/seed/aci/100/100' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Napa Extend',
    brand: 'Beximco',
    genericName: 'Paracetamol 665mg',
    mrp: 25,
    discountPrice: 22,
    image: 'https://picsum.photos/seed/medicine1/400/400',
    description: 'Napa Extend is a sustained release paracetamol for effective relief of body pain and fever.',
    dosage: '1 tablet every 8 hours, not exceeding 6 tablets in 24 hours.',
    category: 'Medicine',
    isTrending: true,
    isFlashSale: true,
    isNew: true,
    discountPercent: 12,
  },
  {
    id: 'p2',
    name: 'Ace Plus',
    brand: 'Square',
    genericName: 'Paracetamol + Caffeine',
    mrp: 30,
    discountPrice: 28,
    image: 'https://picsum.photos/seed/medicine2/400/400',
    description: 'Ace Plus provides fast and effective relief for headache, toothache, and menstrual pain.',
    dosage: '1-2 tablets every 4-6 hours.',
    category: 'Medicine',
    isTrending: true,
    isNew: true,
  },
  {
    id: 'p3',
    name: 'Ceevit 250',
    brand: 'Square',
    genericName: 'Vitamin C 250mg',
    mrp: 50,
    discountPrice: 45,
    image: 'https://picsum.photos/seed/vitaminc/400/400',
    description: 'Ceevit is a chewable Vitamin C supplement to boost your immune system.',
    dosage: '1 tablet daily or as advised by physician.',
    category: 'Supplements',
    isFlashSale: true,
    discountPercent: 10,
  },
  {
    id: 'p4',
    name: 'Omidon',
    brand: 'Incepta',
    genericName: 'Domperidone 10mg',
    mrp: 40,
    discountPrice: 38,
    image: 'https://picsum.photos/seed/medicine4/400/400',
    description: 'Omidon is used for the treatment of nausea and vomiting.',
    dosage: '1 tablet 15-30 minutes before meal.',
    category: 'Medicine',
    isTrending: true,
  },
  {
    id: 'p5',
    name: 'Sergel 20',
    brand: 'Healthcare',
    genericName: 'Esomeprazole 20mg',
    mrp: 70,
    discountPrice: 65,
    image: 'https://picsum.photos/seed/medicine5/400/400',
    description: 'Sergel is used to treat symptoms of gastroesophageal reflux disease (GERD).',
    dosage: '1 tablet daily 30 mins before breakfast.',
    category: 'Medicine',
    isFlashSale: true,
    discountPercent: 7,
  },
  {
    id: 'p6',
    name: 'Dettol Soap',
    brand: 'Reckitt',
    genericName: 'Anti-bacterial Soap',
    mrp: 60,
    discountPrice: 55,
    image: 'https://picsum.photos/seed/soap/400/400',
    description: 'Dettol Original Bar Soap provides trusted Dettol protection from germs.',
    dosage: 'For external use only.',
    category: 'Personal Care',
    isTrending: true,
  },
];

export const BANNERS = [
  'https://picsum.photos/seed/ad1/800/400',
  'https://picsum.photos/seed/ad2/800/400',
  'https://picsum.photos/seed/ad3/800/400',
];

export const ORDERS: Order[] = [
  {
    id: 'PG-94320',
    date: '12 Oct, 2025',
    status: 'Running',
    total: 850,
    items: [
      { ...PRODUCTS[0], quantity: 2 },
      { ...PRODUCTS[1], quantity: 1 },
    ],
    statusHistory: [
      { status: 'Order Placed', time: '10:30 AM, 12 Oct', isCompleted: true },
      { status: 'Processing', time: '11:15 AM, 12 Oct', isCompleted: true },
      { status: 'Shipped', time: '02:00 PM, 12 Oct', isCompleted: true, isCurrent: true },
      { status: 'Out for Delivery', time: 'Pending', isCompleted: false },
      { status: 'Delivered', time: 'Pending', isCompleted: false },
    ]
  },
  {
    id: 'PG-94321',
    date: '10 Oct, 2025',
    status: 'Delivered',
    total: 1200,
    items: [
      { ...PRODUCTS[2], quantity: 3 },
      { ...PRODUCTS[3], quantity: 2 },
    ],
    statusHistory: [
      { status: 'Order Placed', time: '09:00 AM, 10 Oct', isCompleted: true },
      { status: 'Processing', time: '10:00 AM, 10 Oct', isCompleted: true },
      { status: 'Shipped', time: '01:00 PM, 10 Oct', isCompleted: true },
      { status: 'Out for Delivery', time: '04:30 PM, 10 Oct', isCompleted: true },
      { status: 'Delivered', time: '05:15 PM, 10 Oct', isCompleted: true, isCurrent: true },
    ]
  },
  {
    id: 'PG-94322',
    date: '08 Oct, 2025',
    status: 'Cancelled',
    total: 450,
    items: [
      { ...PRODUCTS[4], quantity: 1 },
    ],
    statusHistory: [
      { status: 'Order Placed', time: '11:00 AM, 08 Oct', isCompleted: true },
      { status: 'Cancelled', time: '11:30 AM, 08 Oct', isCompleted: true, isCurrent: true },
    ]
  }
];

export interface Product {
  id: string;
  name: string;
  brand: string;
  genericName: string;
  mrp: number;
  discountPrice: number;
  image: string;
  description: string;
  dosage: string;
  category: string;
  isTrending?: boolean;
  isFlashSale?: boolean;
  isNew?: boolean;
  discountPercent?: number;
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
}

export interface Brand {
  id: string;
  name: string;
  logo: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export type OrderStatus = 'Running' | 'Delivered' | 'Cancelled';

export interface StatusStep {
  status: string;
  time: string;
  isCompleted: boolean;
  isCurrent?: boolean;
}

export interface Order {
  id: string;
  date: string;
  status: OrderStatus;
  total: number;
  items: CartItem[];
  statusHistory: StatusStep[];
}

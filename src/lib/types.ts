export interface Profile {
  id: string;
  role: 'customer' | 'admin';
  full_name: string | null;
  address: string | null;
  phone: string | null;
  top_size: string | null;
  bottom_size: string | null;
  shoe_size: string | null;
}

export interface DbProduct {
  id: string;
  name_en: string;
  name_pt: string;
  category: string;
  price: number;
  stock: number;
  sizes: string[];
  active: boolean;
}

export interface Complaint {
  id: string;
  name: string;
  email: string;
  order_number: string | null;
  category: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  admin_note: string | null;
  created_at: string;
}

export interface ProductChange {
  id: string;
  product_id: string;
  field: string;
  old_value: string | null;
  new_value: string | null;
  created_at: string;
}

export interface Order {
  id: string;
  subtotal: number;
  shipping: number;
  total: number;
  status: 'completed' | 'refunded';
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  name: string;
  color: string | null;
  size: string | null;
  quantity: number;
  unit_price: number;
}

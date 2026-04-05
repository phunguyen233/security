export type PageKey = 'dashboard' | 'products' | 'customers' | 'inventory' | 'orders';

export interface Product {
  id: number;
  name: string;
  price: number;
  description?: string;
}

export interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface Inventory {
  id: number;
  product_id: number;
  quantity: number;
}

export interface Order {
  id: number;
  customer_id: number;
  total_amount: number;
  status: string;
  created_at?: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  product_name?: string;
}

export interface DashboardSummary {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  revenueByMonth?: { year: number; month: number; revenue: number }[];
}

export interface Statistics {
  totalRevenue: number;
  totalProfit: number;
  totalOrders: number;
  averageOrderValue: number;
  revenueByMonth: { month: string; revenue: number; profit: number }[];
}

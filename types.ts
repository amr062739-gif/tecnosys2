
export interface Product {
  id: string;
  code: string;
  name: string;
  price: number;
  stock: number;
}

export interface User {
  id: string;
  username: string;
  password: string;
  role: 'admin' | 'user';
}

export interface Purchase {
  id: string;
  date: string;
  supplierName: string;
  productId: string;
  productName: string;
  quantity: number;
  costPrice: number;
  total: number;
}

export interface SaleItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  vat: number;
  total: number;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  customerName: string;
  sellerId: string;
  sellerName: string;
  date: string;
  items: SaleItem[];
  subTotal: number;
  vatTotal: number;
  grandTotal: number;
}

export interface AppSettings {
  companyName: string;
  currency: string;
  vatEnabled: boolean;
  vatPercent: number;
  logo: string | null;
  adminUsername: string;
  adminPassword: string;
}

export type TabType = 'dashboard' | 'products' | 'purchases' | 'sales' | 'warehouse' | 'reports' | 'settings';

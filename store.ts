
import { Product, User, Purchase, Sale, AppSettings } from './types';

const STORAGE_KEYS = {
  PRODUCTS: 'pos_products',
  USERS: 'pos_users',
  PURCHASES: 'pos_purchases',
  SALES: 'pos_sales',
  SETTINGS: 'pos_settings',
  CURRENT_USER: 'pos_auth_user'
};

export const StorageService = {
  getProducts: (): Product[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]'),
  saveProducts: (products: Product[]) => localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products)),

  getUsers: (): User[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'),
  saveUsers: (users: User[]) => localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users)),

  getPurchases: (): Purchase[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.PURCHASES) || '[]'),
  savePurchases: (purchases: Purchase[]) => localStorage.setItem(STORAGE_KEYS.PURCHASES, JSON.stringify(purchases)),

  getSales: (): Sale[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.SALES) || '[]'),
  saveSales: (sales: Sale[]) => localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales)),

  getSettings: (): AppSettings => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (saved) return JSON.parse(saved);
    return {
      companyName: 'شركتي الرائعة',
      currency: 'EGP',
      vatEnabled: true,
      vatPercent: 14,
      logo: null,
      adminUsername: 'admin',
      adminPassword: 'admin'
    };
  },
  saveSettings: (settings: AppSettings) => localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings)),

  getCurrentUser: (): User | null => JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || 'null'),
  setCurrentUser: (user: User | null) => localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user))
};

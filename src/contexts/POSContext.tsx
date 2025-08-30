import React, { createContext, useContext, useReducer, useEffect } from 'react';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: 'electric' | 'acoustic' | 'bass' | 'classical';
  price: number;
  stock: number;
  minStock: number;
  description?: string;
}

export interface Transaction {
  id: string;
  products: Array<{
    product: Product;
    quantity: number;
    subtotal: number;
  }>;
  total: number;
  paymentMethod: 'cash' | 'gcash';
  timestamp: Date;
  receiptNumber: string;
}

export interface User {
  id: string;
  username: string;
  role: 'admin';
}

interface POSState {
  user: User | null;
  products: Product[];
  transactions: Transaction[];
  cart: Array<{
    product: Product;
    quantity: number;
  }>;
  lowStockAlerts: Product[];
}

type POSAction =
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'DELETE_PRODUCT'; payload: string }
  | { type: 'ADD_TO_CART'; payload: { product: Product; quantity: number } }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'UPDATE_CART_QUANTITY'; payload: { productId: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'COMPLETE_TRANSACTION'; payload: Transaction }
  | { type: 'LOAD_DATA'; payload: Partial<POSState> };

const initialState: POSState = {
  user: null,
  products: [],
  transactions: [],
  cart: [],
  lowStockAlerts: [],
};

// Sample data for development
const sampleProducts: Product[] = [
  {
    id: '1',
    name: 'Fender Player Stratocaster',
    brand: 'Fender',
    category: 'electric',
    price: 45000,
    stock: 5,
    minStock: 2,
    description: 'Professional electric guitar with versatile sound'
  },
  {
    id: '2',
    name: 'Gibson Les Paul Standard',
    brand: 'Gibson',
    category: 'electric',
    price: 125000,
    stock: 3,
    minStock: 1,
    description: 'Iconic electric guitar with rich tone'
  },
  {
    id: '3',
    name: 'Taylor 814ce',
    brand: 'Taylor',
    category: 'acoustic',
    price: 185000,
    stock: 2,
    minStock: 1,
    description: 'Premium acoustic guitar with electronics'
  },
  {
    id: '4',
    name: 'Fender Jazz Bass',
    brand: 'Fender',
    category: 'bass',
    price: 55000,
    stock: 4,
    minStock: 2,
    description: 'Classic bass guitar with punchy tone'
  }
];

function posReducer(state: POSState, action: POSAction): POSState {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, user: action.payload };
    case 'LOGOUT':
      return { ...state, user: null, cart: [] };
    case 'ADD_PRODUCT':
      return { ...state, products: [...state.products, action.payload] };
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map(p =>
          p.id === action.payload.id ? action.payload : p
        ),
      };
    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter(p => p.id !== action.payload),
      };
    case 'ADD_TO_CART':
      const existingItem = state.cart.find(item => item.product.id === action.payload.product.id);
      if (existingItem) {
        return {
          ...state,
          cart: state.cart.map(item =>
            item.product.id === action.payload.product.id
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          ),
        };
      }
      return { ...state, cart: [...state.cart, action.payload] };
    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter(item => item.product.id !== action.payload),
      };
    case 'UPDATE_CART_QUANTITY':
      return {
        ...state,
        cart: state.cart.map(item =>
          item.product.id === action.payload.productId
            ? { ...item, quantity: action.payload.quantity }
            : item
        ),
      };
    case 'CLEAR_CART':
      return { ...state, cart: [] };
    case 'COMPLETE_TRANSACTION':
      // Update product stock
      const updatedProducts = state.products.map(product => {
        const soldItem = action.payload.products.find(p => p.product.id === product.id);
        if (soldItem) {
          return { ...product, stock: product.stock - soldItem.quantity };
        }
        return product;
      });
      
      // Check for low stock alerts
      const lowStockAlerts = updatedProducts.filter(p => p.stock <= p.minStock);
      
      return {
        ...state,
        products: updatedProducts,
        transactions: [action.payload, ...state.transactions],
        cart: [],
        lowStockAlerts,
      };
    case 'LOAD_DATA':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

const POSContext = createContext<{
  state: POSState;
  dispatch: React.Dispatch<POSAction>;
} | null>(null);

export function POSProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(posReducer, initialState);

  // Load data from localStorage on init
  useEffect(() => {
    const savedData = localStorage.getItem('atkins-pos-data');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        dispatch({ type: 'LOAD_DATA', payload: parsedData });
      } catch (error) {
        console.error('Error loading saved data:', error);
        // Load sample data if no saved data exists
        dispatch({ type: 'LOAD_DATA', payload: { products: sampleProducts } });
      }
    } else {
      // Load sample data for first time users
      dispatch({ type: 'LOAD_DATA', payload: { products: sampleProducts } });
    }
  }, []);

  // Save data to localStorage whenever state changes
  useEffect(() => {
    if (state.products.length > 0) {
      localStorage.setItem('atkins-pos-data', JSON.stringify({
        products: state.products,
        transactions: state.transactions,
      }));
    }
  }, [state.products, state.transactions]);

  return (
    <POSContext.Provider value={{ state, dispatch }}>
      {children}
    </POSContext.Provider>
  );
}

export function usePOS() {
  const context = useContext(POSContext);
  if (!context) {
    throw new Error('usePOS must be used within a POSProvider');
  }
  return context;
}
'use client';

import { mesure } from '@/lib/mesure';
import { sansDoublons } from '@/lib/panier';
import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  id: string;
  slug: string;
  nom: string;
  prix: number;
  prixAffiche: string;
  theme: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load from localStorage safely
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cd_cart');
      if (saved) {
        // Version à offrir retirée de la vente : on l'enlève des paniers déjà enregistrés.
        setItems((JSON.parse(saved) as (CartItem & { isGift?: boolean })[]).filter((i) => !i.isGift));
      }
    } catch {
      // ignore
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('cd_cart', JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const addItem = (item: Omit<CartItem, 'id'>) => {
    mesure('panier');
    // Un PDF ne s'achète qu'une fois, seul ou dans un lot.
    setItems((prev) => (prev.some((i) => i.slug === item.slug) ? prev : sansDoublons([...prev, { ...item, id: item.slug }])));
    setIsCartOpen(true);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setItems([]);
  };

  const cartCount = items.length;
  const cartTotal = items.reduce((acc, curr) => acc + curr.prix, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        clearCart,
        cartCount,
        cartTotal,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}


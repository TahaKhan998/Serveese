import React, { createContext, useState, useContext, ReactNode, Dispatch, SetStateAction, useEffect } from 'react';
import { OrderItem } from "@/types/common"
import { useTableSession } from './TableSessionContext';
// Define types for a cart item and cart state

interface CartContextType {
  cart: OrderItem[];
  addToCart: (item: OrderItem) => void;
  removeFromCart: (itemId: string) => void;
  updateCartItemQuantity: (itemId: string, quantity: number) => void; // Function to update item quantity
  clearCart: () => void;
  setCart: Dispatch<SetStateAction<OrderItem[]>>; // Allow direct manipulation of cart if needed
}

// Create the CartContext with a default empty context
const CartContext = createContext<CartContextType | undefined>(undefined);

// Custom hook for using cart context
export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

// CartProvider component to manage the cart state
export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<OrderItem[]>([]);
  const { resetInactivityTimer } = useTableSession();
  console.log("resetInactivityTimer in CartProvider:", resetInactivityTimer);

  // Load cart from localStorage if available
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (!resetInactivityTimer) {
      console.error("resetInactivityTimer is not defined");
      return;
    }
    console.log("Cart changed, resetting inactivity timer");
    resetInactivityTimer();
    console.log(resetInactivityTimer)
    if (cart.length > 0) {
      localStorage.setItem('cart', JSON.stringify(cart));
    } else {
      // Optionally, remove the cart from localStorage when it's empty
      localStorage.removeItem('cart');
    }
  }, [cart]);

  const addToCart = (item: OrderItem) => {
    setCart((prevCart) => {
      const updatedCart = [...prevCart, item];
      return updatedCart;
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart((prevCart) => {
      const updatedCart = prevCart.filter((item) => item.id !== itemId);
      return updatedCart;
    });
  };

  // Function to update the quantity of a cart item
  const updateCartItemQuantity = (itemId: string, quantity: number) => {
    setCart((prevCart) => {
      const updatedCart = prevCart.map((item) =>
        item.id === itemId
          ? { ...item, quantity: Math.max(quantity, 1) } // Ensure quantity is at least 1
          : item
      );
      return updatedCart;
    });
  };

  const clearCart = () => {
    setCart([]); // Clear cart in state
  };

  const value: CartContextType = {
    cart,
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    clearCart,
    setCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};


"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

export type CartItem = {
  id: string | number;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
  link?: string;
  sku?: string;
  currency?: string;
  size?: string | null;
  color?: string | null;
};

type CartContextType = {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string | number) => void;
  updateQuantity: (
    id: string | number,
    quantity: number
  ) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
};

const CartContext =
  createContext<CartContextType | undefined>(
    undefined
  );

const CART_STORAGE_KEY = "klicl-cart";

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartLoaded, setIsCartLoaded] = useState(false);

  /*
  ==========================================
  LOAD CART FROM LOCAL STORAGE
  ==========================================
  */

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(
        CART_STORAGE_KEY
      );

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          const validCart = parsedCart
            .filter(
              (item) =>
                item &&
                item.id !== undefined &&
                item.id !== null
            )
            .map((item) => ({
              ...item,
              quantity: Math.max(
                1,
                Number(item.quantity) || 1
              ),
              price: Number(item.price) || 0,
              currency: item.currency || "TZS",
            }));

          setCart(validCart);
        } else {
          setCart([]);
        }
      } else {
        setCart([]);
      }
    } catch (error) {
      console.error("Failed to load cart:", error);
      setCart([]);
    } finally {
      setIsCartLoaded(true);
    }
  }, []);

  /*
  ==========================================
  SAVE CART TO LOCAL STORAGE
  ==========================================
  */

  useEffect(() => {
    // Usihifadhi cart mpaka initial loading imalizike.
    if (!isCartLoaded) return;

    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cart)
      );

      window.dispatchEvent(
        new Event("klicl-cart-updated")
      );
    } catch (error) {
      console.error("Failed to save cart:", error);
    }
  }, [cart, isCartLoaded]);

  /*
  ==========================================
  ADD TO CART
  ==========================================
  */

  const addToCart = (
    item: Omit<CartItem, "quantity">
  ) => {
    if (!isCartLoaded) return;

    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (cartItem) =>
          String(cartItem.id) === String(item.id) &&
          (cartItem.size || "") === (item.size || "") &&
          (cartItem.color || "") === (item.color || "")
      );

      if (existingItem) {
        return currentCart.map((cartItem) =>
          String(cartItem.id) === String(item.id) &&
          (cartItem.size || "") === (item.size || "") &&
          (cartItem.color || "") === (item.color || "")
            ? {
                ...cartItem,
                quantity:
                  Number(cartItem.quantity || 0) + 1,
              }
            : cartItem
        );
      }

      return [
        ...currentCart,
        {
          ...item,
          quantity: 1,
          price: Number(item.price) || 0,
          currency: item.currency || "TZS",
        },
      ];
    });
  };

  /*
  ==========================================
  REMOVE FROM CART
  ==========================================
  */

  const removeFromCart = (id: string | number) => {
    setCart((currentCart) =>
      currentCart.filter(
        (item) => String(item.id) !== String(id)
      )
    );
  };

  /*
  ==========================================
  UPDATE QUANTITY
  ==========================================
  */

  const updateQuantity = (
    id: string | number,
    quantity: number
  ) => {
    if (quantity < 1) {
      removeFromCart(id);
      return;
    }

    setCart((currentCart) =>
      currentCart.map((item) =>
        String(item.id) === String(id)
          ? {
              ...item,
              quantity,
            }
          : item
      )
    );
  };

  /*
  ==========================================
  CLEAR CART
  ==========================================
  */

  const clearCart = () => {
    setCart([]);
  };

  /*
  ==========================================
  CART COUNT
  ==========================================
  */

  const cartCount = cart.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  );

  /*
  ==========================================
  CART TOTAL
  ==========================================
  */

  const cartTotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

/*
==========================================
CUSTOM CART HOOK
==========================================
*/

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}

import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type MealType = "breakfast" | "lunch" | "dinner";

export interface CartItem {
  id: string;
  day: string;
  mealType: MealType;
  items: string[];
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  deliveryType: "delivery" | "pickup";
  items: CartItem[];
  total: number;
  paymentStatus: "pending" | "paid" | "cod";
  createdAt: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  orders: Order[];
  addOrder: (order: Order) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    loadCart();
    loadOrders();
  }, []);

  const loadCart = async () => {
    try {
      const stored = await AsyncStorage.getItem("cart");
      if (stored) setCart(JSON.parse(stored));
    } catch {}
  };

  const loadOrders = async () => {
    try {
      const stored = await AsyncStorage.getItem("orders");
      if (stored) setOrders(JSON.parse(stored));
    } catch {}
  };

  const saveCart = async (newCart: CartItem[]) => {
    try {
      await AsyncStorage.setItem("cart", JSON.stringify(newCart));
    } catch {}
  };

  const saveOrders = async (newOrders: Order[]) => {
    try {
      await AsyncStorage.setItem("orders", JSON.stringify(newOrders));
    } catch {}
  };

  const addToCart = useCallback((item: Omit<CartItem, "quantity">) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      let newCart: CartItem[];
      if (existing) {
        newCart = prev.map((c) =>
          c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      } else {
        newCart = [...prev, { ...item, quantity: 1 }];
      }
      saveCart(newCart);
      return newCart;
    });
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => {
      const newCart = prev.filter((c) => c.id !== id);
      saveCart(newCart);
      return newCart;
    });
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    setCart((prev) => {
      let newCart: CartItem[];
      if (quantity <= 0) {
        newCart = prev.filter((c) => c.id !== id);
      } else {
        newCart = prev.map((c) => (c.id === id ? { ...c, quantity } : c));
      }
      saveCart(newCart);
      return newCart;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    saveCart([]);
  }, []);

  const addOrder = useCallback((order: Order) => {
    setOrders((prev) => {
      const newOrders = [order, ...prev];
      saveOrders(newOrders);
      return newOrders;
    });
  }, []);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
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
        totalItems,
        totalPrice,
        orders,
        addOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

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
  subtotal: number;
  deliveryCharge: number;
  total: number;
  paymentStatus: "pending" | "paid" | "cod";
  createdAt: string;
}

import { CartItem, MealType } from "@/types/order";

// ─── Delivery Charge ───────────────────────────────────────────────────────

export interface DeliveryBreakdownItem {
  mealType: MealType;
  quantity: number;
  charge: number;
}

export interface DeliveryResult {
  total: number;
  breakdown: DeliveryBreakdownItem[];
}

export function calculateDeliveryCharge(cartItems: CartItem[]): DeliveryResult {
  const quantityByType: Partial<Record<MealType, number>> = {};

  for (const item of cartItems) {
    quantityByType[item.mealType] =
      (quantityByType[item.mealType] ?? 0) + item.quantity;
  }

  const breakdown: DeliveryBreakdownItem[] = [];

  for (const [mealType, quantity] of Object.entries(quantityByType) as [
    MealType,
    number,
  ][]) {
    const charge = quantity <= 3 ? 30 : 30 + (quantity - 3) * 10;
    breakdown.push({ mealType, quantity, charge });
  }

  const total = breakdown.reduce((sum, b) => sum + b.charge, 0);
  return { total, breakdown };
}

// ─── Pre-Order Time Constraint ─────────────────────────────────────────────

function getISTNow(): Date {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60 * 1000;
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
  return new Date(utcMs + IST_OFFSET_MS);
}

export function isOrderAllowed(mealType: MealType): boolean {
  const now = getISTNow();
  const cutoff = new Date(now);

  if (mealType === "breakfast" || mealType === "lunch") {
    cutoff.setDate(now.getDate() - 1);
    cutoff.setHours(20, 0, 0, 0);
  } else {
    cutoff.setHours(12, 0, 0, 0);
  }

  return now <= cutoff;
}

export function getCutoffLabel(mealType: MealType): string {
  if (mealType === "breakfast" || mealType === "lunch") {
    return "Order before 8 PM (previous day)";
  }
  return "Order before 12 PM (same day)";
}

export function getBlockedMealTypes(cartItems: CartItem[]): MealType[] {
  const types = new Set(cartItems.map((c) => c.mealType));
  return [...types].filter((t) => !isOrderAllowed(t));
}

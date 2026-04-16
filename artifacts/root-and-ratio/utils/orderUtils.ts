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

// ─── IST Helpers ───────────────────────────────────────────────────────────

function getISTNow(): Date {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60 * 1000;
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
  return new Date(utcMs + IST_OFFSET_MS);
}

const DAY_NAME_TO_JS_INDEX: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

/**
 * Returns an IST Date object set to midnight of the NEXT (or current-day)
 * occurrence of `dayName`.  If today is already that day, returns today.
 */
function getUpcomingDateForDay(dayName: string): Date {
  const now = getISTNow();
  const todayIdx = now.getDay();
  const targetIdx = DAY_NAME_TO_JS_INDEX[dayName] ?? 1;

  let daysUntil = targetIdx - todayIdx;
  if (daysUntil < 0) daysUntil += 7;

  const date = new Date(now);
  date.setDate(now.getDate() + daysUntil);
  date.setHours(0, 0, 0, 0);
  return date;
}

// ─── Pre-Order Time Constraint ─────────────────────────────────────────────

/**
 * Returns true if it is still within the ordering window for this meal.
 * - Breakfast / Lunch: must order before 8 PM the day before the meal
 * - Dinner: must order before 12 PM on the day of the meal
 */
export function isOrderAllowed(mealType: MealType, day: string): boolean {
  const now = getISTNow();
  const mealDate = getUpcomingDateForDay(day);

  const cutoff = new Date(mealDate);

  if (mealType === "breakfast" || mealType === "lunch") {
    cutoff.setDate(mealDate.getDate() - 1);
    cutoff.setHours(20, 0, 0, 0);
  } else {
    cutoff.setHours(12, 0, 0, 0);
  }

  return now.getTime() <= cutoff.getTime();
}

export function getCutoffLabel(mealType: MealType): string {
  if (mealType === "breakfast" || mealType === "lunch") {
    return "Order before 8 PM";
  }
  return "Order before 12 PM";
}

export function getBlockedMealTypes(cartItems: CartItem[]): MealType[] {
  const blocked = new Set<MealType>();
  for (const item of cartItems) {
    if (!isOrderAllowed(item.mealType, item.day)) {
      blocked.add(item.mealType);
    }
  }
  return [...blocked];
}

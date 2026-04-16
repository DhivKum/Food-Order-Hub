import { Router } from "express";

const router = Router();

type MealType = "breakfast" | "lunch" | "dinner";

interface CartItem {
  id: string;
  day: string;
  mealType: MealType;
  quantity: number;
  price: number;
}

// ─── IST helpers ────────────────────────────────────────────────────────────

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

function isOrderAllowed(mealType: MealType, day: string): boolean {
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

function calculateDeliveryCharge(cartItems: CartItem[]): number {
  const quantityByType: Partial<Record<MealType, number>> = {};

  for (const item of cartItems) {
    quantityByType[item.mealType] =
      (quantityByType[item.mealType] ?? 0) + item.quantity;
  }

  let total = 0;
  for (const [, quantity] of Object.entries(quantityByType) as [
    MealType,
    number,
  ][]) {
    total += quantity <= 3 ? 30 : 30 + (quantity - 3) * 10;
  }

  return total;
}

// ─── POST /api/validate-order ────────────────────────────────────────────────

router.post("/validate-order", (req, res) => {
  const { cartItems, deliveryType } = req.body as {
    mealTypes?: MealType[];
    cartItems: CartItem[];
    deliveryType: "delivery" | "pickup";
  };

  const errors: string[] = [];

  for (const item of cartItems ?? []) {
    if (!isOrderAllowed(item.mealType, item.day)) {
      const label =
        item.mealType === "breakfast" || item.mealType === "lunch"
          ? "Order before 8 PM"
          : "Order before 12 PM";
      errors.push(
        `Pre-order closed for ${item.mealType} on ${item.day}. ${label}.`
      );
    }
  }

  if (errors.length > 0) {
    res.status(400).json({ valid: false, errors });
    return;
  }

  const deliveryCharge =
    deliveryType === "delivery"
      ? calculateDeliveryCharge(cartItems ?? [])
      : 0;

  res.json({ valid: true, deliveryCharge });
});

export default router;

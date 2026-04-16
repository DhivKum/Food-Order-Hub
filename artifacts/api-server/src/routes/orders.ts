import { Router } from "express";

const router = Router();

type MealType = "breakfast" | "lunch" | "dinner";

interface CartItem {
  id: string;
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

function isOrderAllowed(mealType: MealType): boolean {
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
  const { mealTypes, cartItems, deliveryType } = req.body as {
    mealTypes: MealType[];
    cartItems: CartItem[];
    deliveryType: "delivery" | "pickup";
  };

  const errors: string[] = [];

  // Validate pre-order time constraints
  for (const mealType of mealTypes ?? []) {
    if (!isOrderAllowed(mealType)) {
      const label =
        mealType === "breakfast" || mealType === "lunch"
          ? "Order before 8 PM (previous day)"
          : "Order before 12 PM (same day)";
      errors.push(
        `Pre-order closed for ${mealType}. ${label}.`
      );
    }
  }

  if (errors.length > 0) {
    res.status(400).json({ valid: false, errors });
    return;
  }

  // Recalculate delivery charge
  const deliveryCharge =
    deliveryType === "delivery"
      ? calculateDeliveryCharge(cartItems ?? [])
      : 0;

  res.json({ valid: true, deliveryCharge });
});

export default router;

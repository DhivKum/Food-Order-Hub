import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useCart } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";
import { MealItem, MealType } from "@/data/menu";
import { getCutoffLabel, isOrderAllowed } from "@/utils/orderUtils";

interface MealCardProps {
  meal: MealItem;
}

const MEAL_COLORS: Record<MealType, string> = {
  breakfast: "#e8a838",
  lunch: "#4a7c59",
  dinner: "#6b4c82",
};

const MEAL_ICONS: Record<MealType, string> = {
  breakfast: "sunrise",
  lunch: "sun",
  dinner: "moon",
};

export default function MealCard({ meal }: MealCardProps) {
  const colors = useColors();
  const { cart, addToCart, removeFromCart, updateQuantity } = useCart();

  const cartItem = cart.find((c) => c.id === meal.id);
  const quantity = cartItem?.quantity ?? 0;
  const mealColor = MEAL_COLORS[meal.mealType];
  const allowed = isOrderAllowed(meal.mealType, meal.day);

  const handleAdd = () => {
    if (!allowed) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (quantity === 0) {
      addToCart({
        id: meal.id,
        day: meal.day,
        mealType: meal.mealType,
        items: meal.items,
        price: meal.price,
      });
    } else {
      updateQuantity(meal.id, quantity + 1);
    }
  };

  const handleRemove = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (quantity === 1) {
      removeFromCart(meal.id);
    } else {
      updateQuantity(meal.id, quantity - 1);
    }
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: allowed ? colors.border : "#ef9a9a40",
          opacity: allowed ? 1 : 0.7,
        },
      ]}
    >
      {/* Meal type + timing badge */}
      <View style={styles.topRow}>
        <View
          style={[styles.mealBadge, { backgroundColor: mealColor + "18" }]}
        >
          <Feather
            name={MEAL_ICONS[meal.mealType] as any}
            size={13}
            color={mealColor}
          />
          <Text style={[styles.mealBadgeText, { color: mealColor }]}>
            {meal.mealType.charAt(0).toUpperCase() + meal.mealType.slice(1)} ·{" "}
            {meal.timing}
          </Text>
        </View>

        {/* Pre-order cutoff tag */}
        {!allowed ? (
          <View style={styles.closedBadge}>
            <Feather name="lock" size={10} color="#c62828" />
            <Text style={styles.closedText}>Closed</Text>
          </View>
        ) : (
          <View style={[styles.cutoffBadge, { backgroundColor: colors.secondary }]}>
            <Feather name="clock" size={10} color={colors.mutedForeground} />
            <Text style={[styles.cutoffText, { color: colors.mutedForeground }]}>
              {getCutoffLabel(meal.mealType)}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.textBlock}>
          <Text
            style={[styles.itemsText, { color: colors.foreground }]}
          >
            {meal.items.join(", ")}
          </Text>
          <View style={styles.row}>
            <Text style={[styles.price, { color: mealColor }]}>
              ₹{meal.price}
            </Text>
            <Text
              style={[styles.dayLabel, { color: colors.mutedForeground }]}
            >
              {meal.day}
            </Text>
          </View>
        </View>

        <View style={styles.quantityBlock}>
          {!allowed ? (
            <View
              style={[
                styles.closedBtn,
                { backgroundColor: "#fce4ec", borderColor: "#ef9a9a" },
              ]}
            >
              <Feather name="lock" size={14} color="#c62828" />
            </View>
          ) : quantity === 0 ? (
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: mealColor }]}
              onPress={handleAdd}
              activeOpacity={0.8}
            >
              <Feather name="plus" size={18} color="#fff" />
            </TouchableOpacity>
          ) : (
            <View style={[styles.qtyRow, { borderColor: mealColor }]}>
              <TouchableOpacity onPress={handleRemove} style={styles.qtyBtn}>
                <Feather name="minus" size={16} color={mealColor} />
              </TouchableOpacity>
              <Text style={[styles.qtyText, { color: mealColor }]}>
                {quantity}
              </Text>
              <TouchableOpacity onPress={handleAdd} style={styles.qtyBtn}>
                <Feather name="plus" size={16} color={mealColor} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 6,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    gap: 8,
    flexWrap: "wrap",
  },
  mealBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 4,
  },
  mealBadgeText: { fontSize: 12, fontWeight: "600" },
  closedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#fce4ec",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  closedText: { fontSize: 10, fontWeight: "700", color: "#c62828" },
  cutoffBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  cutoffText: { fontSize: 10, fontWeight: "500" },
  content: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  textBlock: { flex: 1, marginRight: 12 },
  itemsText: { fontSize: 14, lineHeight: 20, fontWeight: "400", marginBottom: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  price: { fontSize: 18, fontWeight: "700" },
  dayLabel: { fontSize: 12, fontWeight: "500" },
  quantityBlock: { alignItems: "center", justifyContent: "flex-end" },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  closedBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 10,
    overflow: "hidden",
  },
  qtyBtn: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: {
    fontSize: 15,
    fontWeight: "700",
    minWidth: 24,
    textAlign: "center",
  },
});

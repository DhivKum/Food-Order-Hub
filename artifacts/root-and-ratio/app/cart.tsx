import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CartItem, MealType, useCart } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";
import { getCutoffLabel, isOrderAllowed } from "@/utils/orderUtils";

const MEAL_COLORS: Record<MealType, string> = {
  breakfast: "#e8a838",
  lunch: "#4a7c59",
  dinner: "#6b4c82",
};

const MEAL_LABEL: Record<MealType, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
};

function CartRow({ item }: { item: CartItem }) {
  const colors = useColors();
  const { removeFromCart, updateQuantity } = useCart();
  const mealColor = MEAL_COLORS[item.mealType];
  const allowed = isOrderAllowed(item.mealType);

  return (
    <View
      style={[
        styles.cartRow,
        {
          backgroundColor: colors.card,
          borderColor: allowed ? colors.border : "#f4433630",
          opacity: allowed ? 1 : 0.75,
        },
      ]}
    >
      {!allowed && (
        <View style={[styles.blockedBanner, { backgroundColor: "#f4433614" }]}>
          <Feather name="clock" size={12} color="#c62828" />
          <Text style={styles.blockedText}>
            Pre-order closed · {getCutoffLabel(item.mealType)}
          </Text>
        </View>
      )}
      <View style={styles.cartRowInner}>
        <View style={[styles.mealDot, { backgroundColor: mealColor }]} />
        <View style={styles.cartRowContent}>
          <Text style={[styles.cartRowDay, { color: colors.foreground }]}>
            {item.day} — {MEAL_LABEL[item.mealType]}
          </Text>
          <Text
            style={[styles.cartRowItems, { color: colors.mutedForeground }]}
            numberOfLines={2}
          >
            {item.items.join(", ")}
          </Text>
        </View>
        <View style={styles.cartRowRight}>
          <Text style={[styles.cartRowPrice, { color: mealColor }]}>
            ₹{item.price * item.quantity}
          </Text>
          <View style={styles.cartQtyRow}>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                if (item.quantity === 1) removeFromCart(item.id);
                else updateQuantity(item.id, item.quantity - 1);
              }}
              style={[styles.qtyBtn, { backgroundColor: colors.secondary }]}
            >
              <Feather name="minus" size={14} color={colors.foreground} />
            </TouchableOpacity>
            <Text style={[styles.qtyText, { color: colors.foreground }]}>
              {item.quantity}
            </Text>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                updateQuantity(item.id, item.quantity + 1);
              }}
              style={[styles.qtyBtn, { backgroundColor: colors.secondary }]}
            >
              <Feather name="plus" size={14} color={colors.foreground} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

export default function CartScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { cart, clearCart, subtotal, delivery } = useCart();
  const router = useRouter();

  const total = subtotal + delivery.total;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: "Cart",
          headerStyle: { backgroundColor: colors.card },
          headerTitleStyle: { color: colors.foreground, fontWeight: "700" },
          headerRight: () =>
            cart.length > 0 ? (
              <TouchableOpacity
                onPress={() => {
                  Haptics.notificationAsync(
                    Haptics.NotificationFeedbackType.Warning
                  );
                  clearCart();
                }}
                style={{ marginRight: 16 }}
              >
                <Text
                  style={{
                    color: colors.destructive,
                    fontWeight: "600",
                    fontSize: 14,
                  }}
                >
                  Clear
                </Text>
              </TouchableOpacity>
            ) : null,
        }}
      />

      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="shopping-cart" size={56} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            Cart is empty
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
            Add meals from the menu to get started
          </Text>
          <TouchableOpacity
            style={[styles.browseBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/menu")}
            activeOpacity={0.85}
          >
            <Text style={styles.browseBtnText}>Browse Menu</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={[
              styles.list,
              { paddingBottom: isWeb ? 220 : 190 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            <Text
              style={[
                styles.heading,
                { color: colors.mutedForeground },
              ]}
            >
              {cart.length} meal{cart.length > 1 ? "s" : ""} in cart
            </Text>

            {cart.map((item) => (
              <CartRow key={item.id} item={item} />
            ))}

            {/* Delivery Charge Breakdown */}
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.summaryTitle, { color: colors.foreground }]}>
                Delivery Charges
              </Text>

              {delivery.breakdown.map((b) => (
                <View key={b.mealType} style={styles.summaryRow}>
                  <View style={styles.summaryLeft}>
                    <View
                      style={[
                        styles.mealDotSmall,
                        { backgroundColor: MEAL_COLORS[b.mealType] },
                      ]}
                    />
                    <Text
                      style={[
                        styles.summaryLabel,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      {MEAL_LABEL[b.mealType]}
                      {b.quantity > 3 && (
                        <Text style={{ color: colors.accent }}>
                          {" "}(+{b.quantity - 3} extra)
                        </Text>
                      )}
                    </Text>
                  </View>
                  <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                    ₹{b.charge}
                  </Text>
                </View>
              ))}

              <View
                style={[styles.divider, { backgroundColor: colors.border }]}
              />

              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                  Total Delivery
                </Text>
                <Text style={[styles.summaryValue, { color: colors.foreground, fontWeight: "700" }]}>
                  ₹{delivery.total}
                </Text>
              </View>

              <View style={[styles.summaryRow, { marginTop: 4 }]}>
                <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                  Subtotal
                </Text>
                <Text style={[styles.summaryValue, { color: colors.foreground }]}>
                  ₹{subtotal}
                </Text>
              </View>

              <View style={[styles.summaryRow, { marginTop: 2 }]}>
                <Text style={[styles.totalLabel, { color: colors.foreground }]}>
                  Total (with delivery)
                </Text>
                <Text style={[styles.totalValue, { color: colors.primary }]}>
                  ₹{total}
                </Text>
              </View>

              <Text
                style={[styles.pickupNote, { color: colors.mutedForeground }]}
              >
                Delivery charge waived for self-pickup
              </Text>
            </View>
          </ScrollView>

          {/* Bottom */}
          <View
            style={[
              styles.footer,
              {
                backgroundColor: colors.card,
                borderTopColor: colors.border,
                paddingBottom: isWeb
                  ? insets.bottom + 34
                  : insets.bottom + 12,
              },
            ]}
          >
            <View style={styles.footerRow}>
              <View>
                <Text style={[styles.footerLabel, { color: colors.mutedForeground }]}>
                  Subtotal
                </Text>
                <Text style={[styles.footerTotal, { color: colors.primary }]}>
                  ₹{subtotal}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.checkoutBtn, { backgroundColor: colors.primary }]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  router.push("/checkout");
                }}
                activeOpacity={0.85}
              >
                <Text style={styles.checkoutBtnText}>Checkout</Text>
                <Feather name="arrow-right" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: { fontSize: 20, fontWeight: "700" },
  emptySubtitle: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  browseBtn: {
    marginTop: 8,
    borderRadius: 12,
    paddingHorizontal: 28,
    paddingVertical: 13,
  },
  browseBtnText: { color: "#fff", fontSize: 15, fontWeight: "700" },
  list: { padding: 16, gap: 10 },
  heading: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  cartRow: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  blockedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  blockedText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#c62828",
  },
  cartRowInner: {
    flexDirection: "row",
    padding: 14,
    alignItems: "center",
    gap: 12,
  },
  mealDot: { width: 4, height: 52, borderRadius: 2 },
  mealDotSmall: { width: 8, height: 8, borderRadius: 4 },
  cartRowContent: { flex: 1 },
  cartRowDay: { fontSize: 14, fontWeight: "700", marginBottom: 4 },
  cartRowItems: { fontSize: 12, lineHeight: 17 },
  cartRowRight: { alignItems: "flex-end", gap: 8 },
  cartRowPrice: { fontSize: 16, fontWeight: "800" },
  cartQtyRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: {
    fontSize: 14,
    fontWeight: "700",
    minWidth: 16,
    textAlign: "center",
  },
  summaryCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginTop: 4,
    gap: 8,
  },
  summaryTitle: { fontSize: 15, fontWeight: "700", marginBottom: 4 },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  summaryLabel: { fontSize: 13, fontWeight: "500" },
  summaryValue: { fontSize: 13, fontWeight: "600" },
  divider: { height: 1, marginVertical: 4 },
  totalLabel: { fontSize: 14, fontWeight: "700" },
  totalValue: { fontSize: 18, fontWeight: "800" },
  pickupNote: { fontSize: 11, marginTop: 4 },
  footer: {
    borderTopWidth: 1,
    paddingTop: 14,
    paddingHorizontal: 16,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  footerLabel: { fontSize: 12, fontWeight: "500" },
  footerTotal: { fontSize: 24, fontWeight: "800" },
  checkoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 22,
  },
  checkoutBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});

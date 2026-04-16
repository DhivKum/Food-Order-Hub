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

import { CartItem, useCart } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";
import { MealType } from "@/data/menu";

const MEAL_COLORS: Record<MealType, string> = {
  breakfast: "#e8a838",
  lunch: "#4a7c59",
  dinner: "#6b4c82",
};

function CartRow({ item }: { item: CartItem }) {
  const colors = useColors();
  const { removeFromCart, updateQuantity } = useCart();
  const mealColor = MEAL_COLORS[item.mealType];

  return (
    <View style={[styles.cartRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.mealDot, { backgroundColor: mealColor }]} />
      <View style={styles.cartRowContent}>
        <Text style={[styles.cartRowDay, { color: colors.foreground }]}>
          {item.day} — {item.mealType.charAt(0).toUpperCase() + item.mealType.slice(1)}
        </Text>
        <Text style={[styles.cartRowItems, { color: colors.mutedForeground }]} numberOfLines={2}>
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
          <Text style={[styles.qtyText, { color: colors.foreground }]}>{item.quantity}</Text>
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
  );
}

export default function CartScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { cart, clearCart, totalPrice, totalItems } = useCart();
  const router = useRouter();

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
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                  clearCart();
                }}
                style={{ marginRight: 16 }}
              >
                <Text style={{ color: colors.destructive, fontWeight: "600", fontSize: 14 }}>
                  Clear
                </Text>
              </TouchableOpacity>
            ) : null,
        }}
      />

      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Feather name="shopping-cart" size={56} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Cart is empty</Text>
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
              { paddingBottom: isWeb ? 200 : 160 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            <Text style={[styles.heading, { color: colors.mutedForeground }]}>
              {totalItems} item{totalItems > 1 ? "s" : ""} in cart
            </Text>
            {cart.map((item) => (
              <CartRow key={item.id} item={item} />
            ))}
          </ScrollView>

          {/* Bottom Total + Checkout */}
          <View
            style={[
              styles.footer,
              {
                backgroundColor: colors.card,
                borderTopColor: colors.border,
                paddingBottom: isWeb ? insets.bottom + 34 : insets.bottom + 12,
              },
            ]}
          >
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>Total</Text>
              <Text style={[styles.totalAmount, { color: colors.primary }]}>₹{totalPrice}</Text>
            </View>
            <TouchableOpacity
              style={[styles.checkoutBtn, { backgroundColor: colors.primary }]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push("/checkout");
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.checkoutBtnText}>Proceed to Checkout</Text>
              <Feather name="arrow-right" size={18} color="#fff" />
            </TouchableOpacity>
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
  list: { padding: 16 },
  heading: { fontSize: 13, fontWeight: "600", marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  cartRow: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    alignItems: "center",
    gap: 12,
  },
  mealDot: { width: 4, height: 52, borderRadius: 2 },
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
  qtyText: { fontSize: 14, fontWeight: "700", minWidth: 16, textAlign: "center" },
  footer: {
    borderTopWidth: 1,
    paddingTop: 16,
    paddingHorizontal: 16,
    gap: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: { fontSize: 15, fontWeight: "500" },
  totalAmount: { fontSize: 26, fontWeight: "800" },
  checkoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    paddingVertical: 16,
    gap: 10,
  },
  checkoutBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});

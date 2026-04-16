import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { MealType, useCart } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";
import {
  getCutoffLabel,
  getBlockedMealTypes,
  isOrderAllowed,
} from "@/utils/orderUtils";

type DeliveryType = "delivery" | "pickup";

const MEAL_LABEL: Record<MealType, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
};

const MEAL_COLORS: Record<MealType, string> = {
  breakfast: "#e8a838",
  lunch: "#4a7c59",
  dinner: "#6b4c82",
};

export default function CheckoutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const { cart, subtotal, delivery, clearCart, addOrder } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState<DeliveryType>("delivery");
  const [loading, setLoading] = useState(false);

  const deliveryCharge = deliveryType === "delivery" ? delivery.total : 0;
  const total = subtotal + deliveryCharge;

  // Pre-order constraint check
  const blockedMealTypes = useMemo(() => getBlockedMealTypes(cart), [cart]);
  const hasBlocked = blockedMealTypes.length > 0;

  const isFormValid =
    name.trim().length > 0 &&
    phone.trim().length === 10 &&
    (deliveryType === "pickup" || address.trim().length > 0);

  const canPlaceOrder = isFormValid && !hasBlocked;

  const handlePlaceOrder = async () => {
    if (!canPlaceOrder) return;

    // Re-validate pre-order constraints at submission time
    const reCheck = getBlockedMealTypes(cart);
    if (reCheck.length > 0) {
      Alert.alert(
        "Pre-order Closed",
        `Cannot place order: ${reCheck.map((t) => MEAL_LABEL[t]).join(", ")} pre-order has closed. Please remove these meals.`
      );
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setLoading(true);

    const orderId =
      "RR" +
      Date.now().toString() +
      Math.random().toString(36).substr(2, 4).toUpperCase();

    const order = {
      id: orderId,
      customerName: name.trim(),
      phone: phone.trim(),
      address: deliveryType === "pickup" ? "Self-Pickup" : address.trim(),
      deliveryType,
      items: cart,
      subtotal,
      deliveryCharge,
      total,
      paymentStatus: "cod" as const,
      createdAt: new Date().toISOString(),
    };

    // Backend validation
    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN;
      if (domain) {
        const res = await fetch(`https://${domain}/api/validate-order`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mealTypes: [...new Set(cart.map((c) => c.mealType))],
            cartItems: cart,
            deliveryType,
          }),
        });
        const data = (await res.json()) as {
          valid: boolean;
          errors?: string[];
          deliveryCharge?: number;
        };
        if (!res.ok || !data.valid) {
          setLoading(false);
          Alert.alert(
            "Order Rejected",
            data.errors?.join("\n") ?? "Validation failed. Please try again."
          );
          return;
        }
      }
    } catch {
      // Proceed with local validation if network fails
    }

    setTimeout(() => {
      addOrder(order);
      clearCart();
      setLoading(false);
      router.replace({
        pathname: "/order-confirmed",
        params: { orderId },
      });
    }, 1000);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: "Checkout",
          headerStyle: { backgroundColor: colors.card },
          headerTitleStyle: { color: colors.foreground, fontWeight: "700" },
        }}
      />

      <KeyboardAwareScrollView
        bottomOffset={80}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: isWeb ? insets.bottom + 180 : 160 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Pre-order Warning */}
        {hasBlocked && (
          <View
            style={[
              styles.alertCard,
              { backgroundColor: "#fce4ec", borderColor: "#ef9a9a" },
            ]}
          >
            <Feather name="alert-triangle" size={16} color="#c62828" />
            <View style={styles.alertContent}>
              <Text style={[styles.alertTitle, { color: "#c62828" }]}>
                Pre-order Closed
              </Text>
              {blockedMealTypes.map((t) => (
                <Text key={t} style={[styles.alertText, { color: "#c62828" }]}>
                  · {MEAL_LABEL[t]}: {getCutoffLabel(t)}
                </Text>
              ))}
              <Text style={[styles.alertHint, { color: "#b71c1c" }]}>
                Remove blocked meals from your cart to continue.
              </Text>
            </View>
          </View>
        )}

        {/* Pre-order Info (all allowed) — only breakfast/lunch have advance cutoff */}
        {!hasBlocked && (() => {
          const types = [...new Set(cart.map((c) => c.mealType))].filter(
            (t) => t === "breakfast" || t === "lunch"
          );
          return types.length > 0 ? (
            <View
              style={[
                styles.infoCard,
                { backgroundColor: colors.primary + "10", borderColor: colors.primary + "30" },
              ]}
            >
              <Feather name="clock" size={14} color={colors.primary} />
              <View style={{ flex: 1 }}>
                {types.map((t) => (
                  <Text
                    key={t}
                    style={[styles.infoText, { color: colors.primary }]}
                  >
                    {MEAL_LABEL[t]}: {getCutoffLabel(t)}
                  </Text>
                ))}
              </View>
            </View>
          ) : null;
        })()}

        {/* Order Summary */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            Order Summary
          </Text>

          {cart.map((item) => (
            <View key={item.id} style={styles.summaryItem}>
              <View
                style={[
                  styles.mealDot,
                  { backgroundColor: MEAL_COLORS[item.mealType] },
                ]}
              />
              <Text
                style={[styles.summaryItemText, { color: colors.mutedForeground }]}
              >
                {item.day} {MEAL_LABEL[item.mealType]} x{item.quantity}
              </Text>
              <Text
                style={[styles.summaryItemPrice, { color: colors.foreground }]}
              >
                ₹{item.price * item.quantity}
              </Text>
            </View>
          ))}

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.priceRow}>
            <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>
              Subtotal
            </Text>
            <Text style={[styles.priceValue, { color: colors.foreground }]}>
              ₹{subtotal}
            </Text>
          </View>

          {deliveryType === "delivery" && (
            <>
              {delivery.breakdown.map((b) => (
                <View key={b.mealType} style={styles.priceRow}>
                  <Text
                    style={[
                      styles.priceLabel,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    Delivery · {MEAL_LABEL[b.mealType]}
                    {b.quantity > 3 ? ` (+${b.quantity - 3} extra)` : ""}
                  </Text>
                  <Text
                    style={[styles.priceValue, { color: colors.foreground }]}
                  >
                    ₹{b.charge}
                  </Text>
                </View>
              ))}
              <View style={styles.priceRow}>
                <Text
                  style={[styles.priceLabel, { color: colors.mutedForeground }]}
                >
                  Total Delivery
                </Text>
                <Text style={[styles.priceValue, { color: colors.foreground }]}>
                  ₹{delivery.total}
                </Text>
              </View>
            </>
          )}

          {deliveryType === "pickup" && (
            <View style={styles.priceRow}>
              <Text
                style={[styles.priceLabel, { color: colors.mutedForeground }]}
              >
                Delivery
              </Text>
              <Text style={[styles.priceValue, { color: colors.primary }]}>
                Free (Self-Pickup)
              </Text>
            </View>
          )}

          <View
            style={[
              styles.totalRow,
              { borderTopColor: colors.border },
            ]}
          >
            <Text style={[styles.totalLabel, { color: colors.foreground }]}>
              Total
            </Text>
            <Text style={[styles.totalValue, { color: colors.primary }]}>
              ₹{total}
            </Text>
          </View>
        </View>

        {/* Customer Info */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            Your Details
          </Text>

          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            Full Name *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.secondary,
                color: colors.foreground,
                borderColor: colors.border,
              },
            ]}
            placeholder="Enter your name"
            placeholderTextColor={colors.mutedForeground}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            Phone Number *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.secondary,
                color: colors.foreground,
                borderColor: colors.border,
              },
            ]}
            placeholder="10-digit mobile number"
            placeholderTextColor={colors.mutedForeground}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={10}
          />
        </View>

        {/* Delivery Option */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            Delivery Option
          </Text>

          <View style={styles.deliveryRow}>
            <TouchableOpacity
              style={[
                styles.deliveryOption,
                deliveryType === "delivery" && {
                  borderColor: colors.primary,
                  backgroundColor: colors.primary + "10",
                },
                deliveryType !== "delivery" && {
                  borderColor: colors.border,
                  backgroundColor: colors.secondary,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setDeliveryType("delivery");
              }}
              activeOpacity={0.8}
            >
              <Feather
                name="truck"
                size={20}
                color={
                  deliveryType === "delivery"
                    ? colors.primary
                    : colors.mutedForeground
                }
              />
              <Text
                style={[
                  styles.deliveryText,
                  {
                    color:
                      deliveryType === "delivery"
                        ? colors.primary
                        : colors.mutedForeground,
                  },
                ]}
              >
                Delivery
              </Text>
              {deliveryType === "delivery" && (
                <Text style={[styles.deliveryCharge, { color: colors.primary }]}>
                  +₹{delivery.total}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.deliveryOption,
                deliveryType === "pickup" && {
                  borderColor: colors.primary,
                  backgroundColor: colors.primary + "10",
                },
                deliveryType !== "pickup" && {
                  borderColor: colors.border,
                  backgroundColor: colors.secondary,
                },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setDeliveryType("pickup");
              }}
              activeOpacity={0.8}
            >
              <Feather
                name="map-pin"
                size={20}
                color={
                  deliveryType === "pickup"
                    ? colors.primary
                    : colors.mutedForeground
                }
              />
              <Text
                style={[
                  styles.deliveryText,
                  {
                    color:
                      deliveryType === "pickup"
                        ? colors.primary
                        : colors.mutedForeground,
                  },
                ]}
              >
                Self-Pickup
              </Text>
              <Text
                style={[
                  styles.deliveryCharge,
                  { color: colors.primary, opacity: 0.8 },
                ]}
              >
                Free
              </Text>
            </TouchableOpacity>
          </View>

          {deliveryType === "pickup" && (
            <View
              style={[
                styles.pickupNote,
                { backgroundColor: colors.primary + "10" },
              ]}
            >
              <Feather name="info" size={14} color={colors.primary} />
              <Text style={[styles.pickupNoteText, { color: colors.primary }]}>
                Pickup from TT Gym · No 4/16 MR Radha Salai, 1st Floor, Siruseri
              </Text>
            </View>
          )}

          {deliveryType === "delivery" && (
            <>
              <Text
                style={[
                  styles.label,
                  { color: colors.mutedForeground, marginTop: 12 },
                ]}
              >
                Delivery Address *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  styles.addressInput,
                  {
                    backgroundColor: colors.secondary,
                    color: colors.foreground,
                    borderColor: colors.border,
                  },
                ]}
                placeholder="Enter full delivery address"
                placeholderTextColor={colors.mutedForeground}
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={3}
              />
            </>
          )}
        </View>

        <View
          style={[
            styles.paymentNote,
            {
              backgroundColor: colors.accent + "14",
              borderColor: colors.accent + "30",
            },
          ]}
        >
          <Feather name="credit-card" size={16} color={colors.accent} />
          <Text style={[styles.paymentNoteText, { color: colors.accent }]}>
            Pay on delivery · WhatsApp us after placing order
          </Text>
        </View>
      </KeyboardAwareScrollView>

      {/* Footer */}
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
        <View style={styles.footerTotal}>
          <Text style={[styles.footerTotalLabel, { color: colors.mutedForeground }]}>
            {deliveryType === "delivery" ? "Total (incl. delivery)" : "Total (self-pickup)"}
          </Text>
          <Text style={[styles.footerTotalAmount, { color: colors.primary }]}>
            ₹{total}
          </Text>
        </View>

        {hasBlocked && (
          <Text style={styles.blockedHint}>
            Pre-order closed for one or more meals. Remove them from cart.
          </Text>
        )}

        <TouchableOpacity
          style={[
            styles.placeBtn,
            { backgroundColor: canPlaceOrder ? colors.primary : colors.muted },
          ]}
          onPress={handlePlaceOrder}
          disabled={!canPlaceOrder || loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <Text style={styles.placeBtnText}>Placing Order...</Text>
          ) : (
            <>
              <Text style={styles.placeBtnText}>
                {hasBlocked ? "Pre-order Closed" : "Place Order"}
              </Text>
              {!hasBlocked && (
                <Feather name="check-circle" size={18} color="#fff" />
              )}
              {hasBlocked && (
                <Feather name="lock" size={18} color="#fff" />
              )}
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, gap: 14 },
  alertCard: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  alertContent: { flex: 1, gap: 3 },
  alertTitle: { fontSize: 14, fontWeight: "700", marginBottom: 2 },
  alertText: { fontSize: 12, lineHeight: 18 },
  alertHint: { fontSize: 11, marginTop: 4, fontStyle: "italic" },
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
  },
  infoText: { fontSize: 12, lineHeight: 18, fontWeight: "500" },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 4,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", marginBottom: 8 },
  summaryItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 3,
  },
  mealDot: { width: 8, height: 8, borderRadius: 4 },
  summaryItemText: { flex: 1, fontSize: 12, lineHeight: 18 },
  summaryItemPrice: { fontSize: 12, fontWeight: "600" },
  divider: { height: 1, marginVertical: 8 },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2,
  },
  priceLabel: { fontSize: 13, fontWeight: "500" },
  priceValue: { fontSize: 13, fontWeight: "600" },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    marginTop: 8,
    paddingTop: 10,
  },
  totalLabel: { fontSize: 15, fontWeight: "700" },
  totalValue: { fontSize: 20, fontWeight: "800" },
  label: { fontSize: 13, fontWeight: "600", marginBottom: 6, marginTop: 8 },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  addressInput: {
    height: 80,
    textAlignVertical: "top",
    paddingTop: 12,
  },
  deliveryRow: { flexDirection: "row", gap: 10 },
  deliveryOption: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingVertical: 14,
  },
  deliveryText: { fontSize: 13, fontWeight: "600" },
  deliveryCharge: { fontSize: 11, fontWeight: "700" },
  pickupNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 12,
    borderRadius: 8,
    padding: 10,
  },
  pickupNoteText: { flex: 1, fontSize: 12, lineHeight: 18, fontWeight: "500" },
  paymentNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
  },
  paymentNoteText: { flex: 1, fontSize: 13, fontWeight: "500", lineHeight: 18 },
  footer: {
    borderTopWidth: 1,
    paddingTop: 14,
    paddingHorizontal: 16,
    gap: 8,
  },
  footerTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerTotalLabel: { fontSize: 12, fontWeight: "500" },
  footerTotalAmount: { fontSize: 22, fontWeight: "800" },
  blockedHint: {
    fontSize: 11,
    color: "#c62828",
    textAlign: "center",
  },
  placeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    paddingVertical: 16,
    gap: 10,
  },
  placeBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});

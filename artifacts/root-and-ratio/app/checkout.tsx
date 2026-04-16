import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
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

import { useCart } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";

type DeliveryType = "delivery" | "pickup";

export default function CheckoutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const { cart, totalPrice, clearCart, addOrder } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState<DeliveryType>("delivery");
  const [loading, setLoading] = useState(false);

  const isValid =
    name.trim().length > 0 &&
    phone.trim().length === 10 &&
    (deliveryType === "pickup" || address.trim().length > 0);

  const handlePlaceOrder = async () => {
    if (!isValid) {
      Alert.alert("Missing Details", "Please fill in all required fields.");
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
      total: totalPrice,
      paymentStatus: "cod" as const,
      createdAt: new Date().toISOString(),
    };

    setTimeout(() => {
      addOrder(order);
      clearCart();
      setLoading(false);
      router.replace({
        pathname: "/order-confirmed",
        params: { orderId },
      });
    }, 1200);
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
          { paddingBottom: isWeb ? insets.bottom + 160 : 140 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Order Summary */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
              {cart.length} meal{cart.length > 1 ? "s" : ""}
            </Text>
            <Text style={[styles.summaryTotal, { color: colors.primary }]}>₹{totalPrice}</Text>
          </View>
          {cart.map((item) => (
            <Text key={item.id} style={[styles.summaryItem, { color: colors.mutedForeground }]}>
              · {item.day} {item.mealType} x{item.quantity} — ₹{item.price * item.quantity}
            </Text>
          ))}
        </View>

        {/* Customer Info */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Your Details</Text>

          <Text style={[styles.label, { color: colors.mutedForeground }]}>Full Name *</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.secondary, color: colors.foreground, borderColor: colors.border }]}
            placeholder="Enter your name"
            placeholderTextColor={colors.mutedForeground}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <Text style={[styles.label, { color: colors.mutedForeground }]}>Phone Number *</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.secondary, color: colors.foreground, borderColor: colors.border }]}
            placeholder="10-digit mobile number"
            placeholderTextColor={colors.mutedForeground}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={10}
          />
        </View>

        {/* Delivery Type */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Delivery Option</Text>

          <View style={styles.deliveryRow}>
            <TouchableOpacity
              style={[
                styles.deliveryOption,
                deliveryType === "delivery" && { borderColor: colors.primary, backgroundColor: colors.primary + "10" },
                deliveryType !== "delivery" && { borderColor: colors.border, backgroundColor: colors.secondary },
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
                color={deliveryType === "delivery" ? colors.primary : colors.mutedForeground}
              />
              <Text style={[
                styles.deliveryText,
                { color: deliveryType === "delivery" ? colors.primary : colors.mutedForeground },
              ]}>
                Delivery
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.deliveryOption,
                deliveryType === "pickup" && { borderColor: colors.primary, backgroundColor: colors.primary + "10" },
                deliveryType !== "pickup" && { borderColor: colors.border, backgroundColor: colors.secondary },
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
                color={deliveryType === "pickup" ? colors.primary : colors.mutedForeground}
              />
              <Text style={[
                styles.deliveryText,
                { color: deliveryType === "pickup" ? colors.primary : colors.mutedForeground },
              ]}>
                Self-Pickup (Free)
              </Text>
            </TouchableOpacity>
          </View>

          {deliveryType === "pickup" && (
            <View style={[styles.pickupNote, { backgroundColor: colors.primary + "10" }]}>
              <Feather name="info" size={14} color={colors.primary} />
              <Text style={[styles.pickupNoteText, { color: colors.primary }]}>
                Pickup from TT Gym, Siruseri · No 4/16 MR Radha Salai, 1st Floor
              </Text>
            </View>
          )}

          {deliveryType === "delivery" && (
            <>
              <Text style={[styles.label, { color: colors.mutedForeground, marginTop: 12 }]}>
                Delivery Address *
              </Text>
              <TextInput
                style={[
                  styles.input,
                  styles.addressInput,
                  { backgroundColor: colors.secondary, color: colors.foreground, borderColor: colors.border },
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

        {/* Payment Note */}
        <View style={[styles.paymentNote, { backgroundColor: colors.accent + "14", borderColor: colors.accent + "30" }]}>
          <Feather name="credit-card" size={16} color={colors.accent} />
          <Text style={[styles.paymentNoteText, { color: colors.accent }]}>
            Pay on delivery / WhatsApp us after placing the order
          </Text>
        </View>
      </KeyboardAwareScrollView>

      {/* Place Order Button */}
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
            Total to pay
          </Text>
          <Text style={[styles.footerTotalAmount, { color: colors.primary }]}>
            ₹{totalPrice}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.placeBtn,
            { backgroundColor: isValid ? colors.primary : colors.muted },
          ]}
          onPress={handlePlaceOrder}
          disabled={!isValid || loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <Text style={styles.placeBtnText}>Placing Order...</Text>
          ) : (
            <>
              <Text style={styles.placeBtnText}>Place Order</Text>
              <Feather name="check-circle" size={18} color="#fff" />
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
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", marginBottom: 12 },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  summaryLabel: { fontSize: 14, fontWeight: "500" },
  summaryTotal: { fontSize: 22, fontWeight: "800" },
  summaryItem: { fontSize: 12, lineHeight: 18 },
  label: { fontSize: 13, fontWeight: "600", marginBottom: 6, marginTop: 12 },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  addressInput: { height: 80, textAlignVertical: "top", paddingTop: 12 },
  deliveryRow: { flexDirection: "row", gap: 10 },
  deliveryOption: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingVertical: 14,
  },
  deliveryText: { fontSize: 13, fontWeight: "600" },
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
    gap: 12,
  },
  footerTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerTotalLabel: { fontSize: 14, fontWeight: "500" },
  footerTotalAmount: { fontSize: 24, fontWeight: "800" },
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

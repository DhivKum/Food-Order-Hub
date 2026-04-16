import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo } from "react";
import {
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useCart } from "@/context/CartContext";
import { useColors } from "@/hooks/useColors";

const HOTEL_PHONE = "8148380121";

const MEAL_LABEL: Record<string, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
};

export default function OrderConfirmedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const { orders } = useCart();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const order = useMemo(
    () => orders.find((o) => o.id === orderId),
    [orders, orderId]
  );

  const buildHotelMessage = () => {
    if (!order) {
      return `New order received!\nOrder ID: ${orderId}\nPlease check the app for details.`;
    }

    const itemLines = order.items
      .map(
        (item) =>
          `  • ${item.day} ${MEAL_LABEL[item.mealType] ?? item.mealType} x${item.quantity} — ₹${item.price * item.quantity}`
      )
      .join("\n");

    const lines = [
      `🌾 *New Root & Ratio Order*`,
      `Order ID: *${order.id}*`,
      ``,
      `*Customer:* ${order.customerName}`,
      `*Phone:* ${order.phone}`,
      `*Type:* ${order.deliveryType === "pickup" ? "Self-Pickup" : "Delivery"}`,
      order.deliveryType === "delivery"
        ? `*Address:* ${order.address}`
        : null,
      ``,
      `*Items:*`,
      itemLines,
      ``,
      `Subtotal: ₹${order.subtotal}`,
      order.deliveryCharge > 0
        ? `Delivery: ₹${order.deliveryCharge}`
        : `Delivery: Free (Pickup)`,
      `*Total: ₹${order.total}*`,
      ``,
      `Payment: Cash on Delivery`,
    ]
      .filter((l) => l !== null)
      .join("\n");

    return lines;
  };

  const notifyHotel = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const msg = buildHotelMessage();
    Linking.openURL(
      `https://wa.me/91${HOTEL_PHONE}?text=${encodeURIComponent(msg)}`
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: "Order Confirmed",
          headerStyle: { backgroundColor: colors.card },
          headerTitleStyle: { color: colors.foreground, fontWeight: "700" },
          headerLeft: () => null,
          gestureEnabled: false,
        }}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: isWeb ? insets.top + 80 : 32, paddingBottom: isWeb ? insets.bottom + 180 : 140 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Success Icon */}
        <View style={[styles.iconContainer, { backgroundColor: colors.primary + "18" }]}>
          <Feather name="check-circle" size={64} color={colors.primary} />
        </View>

        <Text style={[styles.title, { color: colors.foreground }]}>Order Placed!</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Your healthy meal is confirmed. Thank you for choosing Root &amp; Ratio.
        </Text>

        {/* Order ID */}
        {orderId ? (
          <View style={[styles.orderIdBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.orderIdLabel, { color: colors.mutedForeground }]}>
              Order ID
            </Text>
            <Text style={[styles.orderId, { color: colors.primary }]} selectable>
              {orderId}
            </Text>
          </View>
        ) : null}

        {/* Order summary if available */}
        {order && (
          <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.summaryTitle, { color: colors.foreground }]}>
              Order Summary
            </Text>
            {order.items.map((item) => (
              <View key={item.id} style={styles.summaryRow}>
                <Text style={[styles.summaryText, { color: colors.mutedForeground }]}>
                  {item.day} {MEAL_LABEL[item.mealType] ?? item.mealType} x{item.quantity}
                </Text>
                <Text style={[styles.summaryPrice, { color: colors.foreground }]}>
                  ₹{item.price * item.quantity}
                </Text>
              </View>
            ))}
            <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>
                {order.deliveryType === "pickup" ? "Delivery" : "Total Delivery"}
              </Text>
              <Text style={[styles.summaryPrice, { color: colors.foreground }]}>
                {order.deliveryCharge > 0 ? `₹${order.deliveryCharge}` : "Free"}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.totalLabel, { color: colors.foreground }]}>Total</Text>
              <Text style={[styles.totalValue, { color: colors.primary }]}>
                ₹{order.total}
              </Text>
            </View>
          </View>
        )}

        {/* Info */}
        <View style={[styles.infoCard, { backgroundColor: colors.secondary }]}>
          {[
            { icon: "message-circle", text: "Tap below to notify the restaurant via WhatsApp" },
            { icon: "truck", text: order?.deliveryType === "pickup" ? "Self-Pickup from TT Gym, Siruseri" : "Delivery to your address" },
            { icon: "credit-card", text: "Pay on delivery (Cash)" },
          ].map((info) => (
            <View key={info.icon} style={styles.infoRow}>
              <Feather name={info.icon as any} size={16} color={colors.primary} />
              <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
                {info.text}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Actions */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: isWeb ? insets.bottom + 34 : insets.bottom + 16,
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.waBtn, { backgroundColor: "#25D366" }]}
          onPress={notifyHotel}
          activeOpacity={0.85}
        >
          <Feather name="message-circle" size={20} color="#fff" />
          <Text style={styles.waBtnText}>Notify Restaurant on WhatsApp</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.homeBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.replace("/")}
          activeOpacity={0.85}
        >
          <Feather name="home" size={18} color="#fff" />
          <Text style={styles.homeBtnText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 16,
  },
  iconContainer: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
  },
  orderIdBox: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 12,
    alignItems: "center",
    width: "100%",
  },
  orderIdLabel: { fontSize: 12, fontWeight: "500", marginBottom: 4 },
  orderId: { fontSize: 18, fontWeight: "800", letterSpacing: 0.5 },
  summaryCard: {
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  summaryTitle: { fontSize: 15, fontWeight: "700", marginBottom: 4 },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryText: { flex: 1, fontSize: 13, lineHeight: 18 },
  summaryLabel: { flex: 1, fontSize: 13, fontWeight: "500" },
  summaryPrice: { fontSize: 13, fontWeight: "600" },
  summaryDivider: { height: 1, marginVertical: 6 },
  totalLabel: { flex: 1, fontSize: 15, fontWeight: "700" },
  totalValue: { fontSize: 18, fontWeight: "800" },
  infoCard: {
    width: "100%",
    borderRadius: 14,
    padding: 16,
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoText: { flex: 1, fontSize: 13, lineHeight: 18 },
  footer: {
    borderTopWidth: 1,
    paddingTop: 12,
    paddingHorizontal: 16,
    gap: 10,
  },
  waBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    paddingVertical: 15,
  },
  waBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  homeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 14,
    paddingVertical: 15,
  },
  homeBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});

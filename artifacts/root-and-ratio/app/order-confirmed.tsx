import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

const PHONE = "8148380121";

export default function OrderConfirmedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const openWhatsApp = () => {
    const msg = `Hi! I placed an order with ID: ${orderId}. Please confirm.`;
    Linking.openURL(
      `https://wa.me/91${PHONE}?text=${encodeURIComponent(msg)}`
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

      <View
        style={[
          styles.content,
          { paddingTop: isWeb ? insets.top + 67 : 0 },
        ]}
      >
        {/* Success Icon */}
        <View style={[styles.iconContainer, { backgroundColor: colors.primary + "18" }]}>
          <Feather name="check-circle" size={64} color={colors.primary} />
        </View>

        <Text style={[styles.title, { color: colors.foreground }]}>Order Placed!</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Your healthy meal is on its way. Thank you for choosing Root &amp; Ratio.
        </Text>

        {orderId ? (
          <View style={[styles.orderIdBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.orderIdLabel, { color: colors.mutedForeground }]}>
              Order ID
            </Text>
            <Text style={[styles.orderId, { color: colors.primary }]}>{orderId}</Text>
          </View>
        ) : null}

        {/* Info */}
        <View style={[styles.infoCard, { backgroundColor: colors.secondary }]}>
          {[
            { icon: "clock", text: "We'll confirm via WhatsApp shortly" },
            { icon: "truck", text: "Delivery or pickup as per your selection" },
            { icon: "phone", text: `Call us: ${PHONE}` },
          ].map((info) => (
            <View key={info.icon} style={styles.infoRow}>
              <Feather name={info.icon as any} size={16} color={colors.primary} />
              <Text style={[styles.infoText, { color: colors.mutedForeground }]}>
                {info.text}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Actions */}
      <View
        style={[
          styles.footer,
          {
            paddingBottom: isWeb ? insets.bottom + 34 : insets.bottom + 16,
          },
        ]}
      >
        <TouchableOpacity
          style={[styles.waBtn, { backgroundColor: "#25D366" }]}
          onPress={openWhatsApp}
          activeOpacity={0.85}
        >
          <Feather name="message-circle" size={20} color="#fff" />
          <Text style={styles.waBtnText}>Confirm on WhatsApp</Text>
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
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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
  },
  orderIdLabel: { fontSize: 12, fontWeight: "500", marginBottom: 4 },
  orderId: { fontSize: 18, fontWeight: "800", letterSpacing: 0.5 },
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
    paddingHorizontal: 16,
    paddingTop: 12,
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

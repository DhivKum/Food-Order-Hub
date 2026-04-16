import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React from "react";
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

import CartBadge from "@/components/CartBadge";
import { useColors } from "@/hooks/useColors";

const PHONE = "8148380121";
const ADDRESS = "No 4/16 MR Radha Salai, 1st Floor, Siruseri, Chennai - 603103";

const MEAL_SCHEDULE = [
  { meal: "Breakfast", time: "8:00 AM", icon: "sunrise", color: "#e8a838" },
  { meal: "Lunch", time: "12:30 PM", icon: "sun", color: "#4a7c59" },
  { meal: "Dinner", time: "7:00 PM", icon: "moon", color: "#6b4c82" },
];

const HIGHLIGHTS = [
  { icon: "activity", label: "High Fiber", color: "#4a7c59" },
  { icon: "zap", label: "Moderate Protein", color: "#e8a838" },
  { icon: "droplet", label: "Essential Fat", color: "#6b4c82" },
];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isWeb = Platform.OS === "web";

  const openWhatsApp = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const url = `https://wa.me/91${PHONE}?text=Hi%2C%20I%20would%20like%20to%20order%20from%20Root%20%26%20Ratio`;
    Linking.openURL(url);
  };

  const callUs = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`tel:${PHONE}`);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: isWeb ? insets.top + 67 : insets.top + 16,
            paddingBottom: isWeb ? 160 : 120,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Image
              source={require("@/assets/images/icon.png")}
              style={styles.logo}
              contentFit="contain"
            />
          </View>
          <View style={styles.titleBlock}>
            <Text style={[styles.brand, { color: colors.primary }]}>
              Root &amp; Ratio
            </Text>
            <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
              High Fiber, Moderate Protein, Essential Fat
            </Text>
          </View>
        </View>

        {/* Hero Image */}
        <View style={styles.heroContainer}>
          <Image
            source={require("@/assets/images/breakfast_hero.png")}
            style={styles.heroImage}
            contentFit="cover"
          />
          <View style={[styles.heroBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.heroBadgeText}>From 21/04/2026</Text>
          </View>
        </View>

        {/* Highlights */}
        <View style={styles.highlightsRow}>
          {HIGHLIGHTS.map((h) => (
            <View
              key={h.label}
              style={[
                styles.highlightCard,
                { backgroundColor: h.color + "14", borderColor: h.color + "30" },
              ]}
            >
              <Feather name={h.icon as any} size={18} color={h.color} />
              <Text style={[styles.highlightText, { color: h.color }]}>{h.label}</Text>
            </View>
          ))}
        </View>

        {/* Meal Schedule */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Meal Schedule
          </Text>
          {MEAL_SCHEDULE.map((s) => (
            <View key={s.meal} style={styles.scheduleRow}>
              <View style={[styles.scheduleIcon, { backgroundColor: s.color + "18" }]}>
                <Feather name={s.icon as any} size={16} color={s.color} />
              </View>
              <Text style={[styles.scheduleMeal, { color: colors.foreground }]}>
                {s.meal}
              </Text>
              <Text style={[styles.scheduleTime, { color: s.color }]}>{s.time}</Text>
            </View>
          ))}
        </View>

        {/* Location */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Location
          </Text>
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={16} color={colors.primary} />
            <Text style={[styles.locationText, { color: colors.mutedForeground }]}>
              {ADDRESS}
            </Text>
          </View>
          <Text style={[styles.pickupNote, { color: colors.primary }]}>
            Self-Pickup Available · Also on Swiggy &amp; Zomato
          </Text>
        </View>

        {/* CTA Buttons */}
        <TouchableOpacity
          style={[styles.menuBtn, { backgroundColor: colors.primary }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push("/menu");
          }}
          activeOpacity={0.85}
        >
          <Feather name="book-open" size={18} color="#fff" />
          <Text style={styles.menuBtnText}>View Weekly Menu</Text>
          <Feather name="arrow-right" size={18} color="#fff" />
        </TouchableOpacity>

        <View style={styles.contactRow}>
          <TouchableOpacity
            style={[styles.contactBtn, { backgroundColor: "#25D366" }]}
            onPress={openWhatsApp}
            activeOpacity={0.85}
          >
            <Feather name="message-circle" size={18} color="#fff" />
            <Text style={styles.contactBtnText}>WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.contactBtn, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
            onPress={callUs}
            activeOpacity={0.85}
          >
            <Feather name="phone" size={18} color={colors.primary} />
            <Text style={[styles.contactBtnText, { color: colors.primary }]}>
              {PHONE}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <CartBadge />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 0 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 14,
  },
  logoContainer: {
    width: 60,
    height: 60,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#f0f0f0",
  },
  logo: { width: 60, height: 60 },
  titleBlock: { flex: 1 },
  brand: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },
  heroContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    overflow: "hidden",
    height: 180,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  heroBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  highlightsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  highlightCard: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: "center",
    gap: 4,
  },
  highlightText: {
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  scheduleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 12,
  },
  scheduleIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  scheduleMeal: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
  },
  scheduleTime: {
    fontSize: 14,
    fontWeight: "700",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 8,
  },
  locationText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  pickupNote: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },
  menuBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 14,
    paddingVertical: 16,
  },
  menuBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
    textAlign: "center",
  },
  contactRow: {
    flexDirection: "row",
    gap: 10,
    marginHorizontal: 16,
  },
  contactBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    paddingVertical: 13,
  },
  contactBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});

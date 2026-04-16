import { Feather } from "@expo/vector-icons";
import { Stack } from "expo-router";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import CartBadge from "@/components/CartBadge";
import MealCard from "@/components/MealCard";
import { DAYS, MENU, MealType } from "@/data/menu";
import { useColors } from "@/hooks/useColors";

const MEAL_TYPES: { type: MealType; label: string; icon: string; price: number }[] = [
  { type: "breakfast", label: "Breakfast", icon: "sunrise", price: 130 },
  { type: "lunch", label: "Lunch", icon: "sun", price: 170 },
  { type: "dinner", label: "Dinner", icon: "moon", price: 130 },
];

const MEAL_TYPE_COLORS: Record<MealType, string> = {
  breakfast: "#e8a838",
  lunch: "#4a7c59",
  dinner: "#6b4c82",
};

export default function MenuScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [selectedMeal, setSelectedMeal] = useState<MealType | "all">("all");

  const dayMeals = MENU.filter((m) => {
    const matchDay = m.day === selectedDay;
    const matchMeal = selectedMeal === "all" || m.mealType === selectedMeal;
    return matchDay && matchMeal;
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: "Weekly Menu",
          headerStyle: { backgroundColor: colors.card },
          headerTitleStyle: { color: colors.foreground, fontWeight: "700" },
        }}
      />

      {/* Day Selector */}
      <View style={[styles.daySelector, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dayScrollContent}
        >
          {DAYS.map((day) => {
            const active = day === selectedDay;
            return (
              <TouchableOpacity
                key={day}
                style={[
                  styles.dayChip,
                  active && { backgroundColor: colors.primary },
                  !active && { backgroundColor: colors.secondary },
                ]}
                onPress={() => setSelectedDay(day)}
                activeOpacity={0.8}
              >
                <Text style={[
                  styles.dayChipText,
                  { color: active ? "#fff" : colors.mutedForeground },
                ]}>
                  {day.slice(0, 3)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Meal Type Filter */}
      <View style={[styles.mealFilter, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContent}>
          <TouchableOpacity
            style={[
              styles.filterChip,
              selectedMeal === "all" && { backgroundColor: colors.foreground },
              selectedMeal !== "all" && { backgroundColor: colors.secondary },
            ]}
            onPress={() => setSelectedMeal("all")}
            activeOpacity={0.8}
          >
            <Text style={[
              styles.filterText,
              { color: selectedMeal === "all" ? "#fff" : colors.mutedForeground },
            ]}>
              All Meals
            </Text>
          </TouchableOpacity>

          {MEAL_TYPES.map((mt) => {
            const active = selectedMeal === mt.type;
            const col = MEAL_TYPE_COLORS[mt.type];
            return (
              <TouchableOpacity
                key={mt.type}
                style={[
                  styles.filterChip,
                  active && { backgroundColor: col },
                  !active && { backgroundColor: colors.secondary },
                ]}
                onPress={() => setSelectedMeal(mt.type)}
                activeOpacity={0.8}
              >
                <Feather name={mt.icon as any} size={13} color={active ? "#fff" : col} />
                <Text style={[
                  styles.filterText,
                  { color: active ? "#fff" : colors.mutedForeground },
                ]}>
                  {mt.label} · ₹{mt.price}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Menu Items */}
      <ScrollView
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: isWeb ? insets.bottom + 160 : 130 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.dayHeader, { color: colors.foreground }]}>
          {selectedDay}'s Menu
        </Text>

        {dayMeals.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="calendar" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No meals available
            </Text>
          </View>
        ) : (
          dayMeals.map((meal) => <MealCard key={meal.id} meal={meal} />)
        )}
      </ScrollView>

      <CartBadge />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  daySelector: {
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  dayScrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  dayChip: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  dayChipText: {
    fontSize: 13,
    fontWeight: "600",
  },
  mealFilter: {
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  filterContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 5,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
  },
  listContent: {
    paddingTop: 8,
  },
  dayHeader: {
    fontSize: 20,
    fontWeight: "800",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  empty: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "500",
  },
});

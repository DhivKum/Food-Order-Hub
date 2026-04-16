export type MealType = "breakfast" | "lunch" | "dinner";

export interface MealItem {
  id: string;
  day: string;
  dayIndex: number;
  mealType: MealType;
  items: string[];
  price: number;
  timing: string;
}

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const MEAL_TIMINGS: Record<MealType, string> = {
  breakfast: "8:00 AM",
  lunch: "12:30 PM",
  dinner: "7:00 PM",
};

export const MEAL_PRICES: Record<MealType, number> = {
  breakfast: 130,
  lunch: 170,
  dinner: 130,
};

export const MENU: MealItem[] = [
  // MONDAY
  {
    id: "mon-breakfast",
    day: "Monday",
    dayIndex: 0,
    mealType: "breakfast",
    items: ["Corn dosa", "Chutney", "Sambar", "Chickpea salad"],
    price: 130,
    timing: "8:00 AM",
  },
  {
    id: "mon-lunch",
    day: "Monday",
    dayIndex: 0,
    mealType: "lunch",
    items: [
      "Hand pounded rice",
      "Sambar",
      "Poriyal",
      "Kootu",
      "Rasam",
      "Chickpea salad",
      "Curd",
    ],
    price: 170,
    timing: "12:30 PM",
  },
  {
    id: "mon-dinner",
    day: "Monday",
    dayIndex: 0,
    mealType: "dinner",
    items: ["Ragi idli", "Chutney", "Sambar", "Chickpea salad"],
    price: 130,
    timing: "7:00 PM",
  },
  // TUESDAY
  {
    id: "tue-breakfast",
    day: "Tuesday",
    dayIndex: 1,
    mealType: "breakfast",
    items: ["Thinai pongal", "Chutney", "Sambar", "Rajma salad"],
    price: 130,
    timing: "8:00 AM",
  },
  {
    id: "tue-lunch",
    day: "Tuesday",
    dayIndex: 1,
    mealType: "lunch",
    items: [
      "Karuppu kavuni rice",
      "Kara kuzhambu",
      "Poriyal",
      "Kootu",
      "Rasam",
      "Rajma salad",
      "Curd",
    ],
    price: 170,
    timing: "12:30 PM",
  },
  {
    id: "tue-dinner",
    day: "Tuesday",
    dayIndex: 1,
    mealType: "dinner",
    items: ["Kambu dosa", "Chutney", "Sambar", "Rajma salad"],
    price: 130,
    timing: "7:00 PM",
  },
  // WEDNESDAY
  {
    id: "wed-breakfast",
    day: "Wednesday",
    dayIndex: 2,
    mealType: "breakfast",
    items: ["Mixed millet idli", "Chutney", "Sambar", "Green gram salad"],
    price: 130,
    timing: "8:00 AM",
  },
  {
    id: "wed-lunch",
    day: "Wednesday",
    dayIndex: 2,
    mealType: "lunch",
    items: [
      "Mapillai samba rice",
      "Sambar",
      "Poriyal",
      "Kootu",
      "Rasam",
      "Green gram salad",
      "Curd",
    ],
    price: 170,
    timing: "12:30 PM",
  },
  {
    id: "wed-dinner",
    day: "Wednesday",
    dayIndex: 2,
    mealType: "dinner",
    items: ["Ragi vegetable adai", "Chutney", "Green gram salad"],
    price: 130,
    timing: "7:00 PM",
  },
  // THURSDAY
  {
    id: "thu-breakfast",
    day: "Thursday",
    dayIndex: 3,
    mealType: "breakfast",
    items: ["Horse gram dosa", "Chutney", "Sambar", "Peanut salad"],
    price: 130,
    timing: "8:00 AM",
  },
  {
    id: "thu-lunch",
    day: "Thursday",
    dayIndex: 3,
    mealType: "lunch",
    items: [
      "Samba wheat rice",
      "Onion gravy",
      "Poriyal",
      "Kootu",
      "Rasam",
      "Peanut salad",
      "Curd",
    ],
    price: 170,
    timing: "12:30 PM",
  },
  {
    id: "thu-dinner",
    day: "Thursday",
    dayIndex: 3,
    mealType: "dinner",
    items: ["Kambu upma with peanuts"],
    price: 130,
    timing: "7:00 PM",
  },
  // FRIDAY
  {
    id: "fri-breakfast",
    day: "Friday",
    dayIndex: 4,
    mealType: "breakfast",
    items: ["Ragi dosa", "Chutney", "Sambar", "White chickpea salad"],
    price: 130,
    timing: "8:00 AM",
  },
  {
    id: "fri-lunch",
    day: "Friday",
    dayIndex: 4,
    mealType: "lunch",
    items: [
      "Pongar rice",
      "Green gram gravy",
      "Poriyal",
      "Kootu",
      "Rasam",
      "Chickpea salad",
      "Curd",
    ],
    price: 170,
    timing: "12:30 PM",
  },
  {
    id: "fri-dinner",
    day: "Friday",
    dayIndex: 4,
    mealType: "dinner",
    items: ["Navadhanyam dosa", "Chutney", "Sambar", "Chickpea salad"],
    price: 130,
    timing: "7:00 PM",
  },
  // SATURDAY
  {
    id: "sat-breakfast",
    day: "Saturday",
    dayIndex: 5,
    mealType: "breakfast",
    items: ["Kambu idli", "Chutney", "Sambar", "Karamani salad"],
    price: 130,
    timing: "8:00 AM",
  },
  {
    id: "sat-lunch",
    day: "Saturday",
    dayIndex: 5,
    mealType: "lunch",
    items: [
      "Hand-pounded rice",
      "Garlic gravy",
      "Poriyal",
      "Kootu",
      "Rasam",
      "Karamani salad",
      "Curd",
    ],
    price: 170,
    timing: "12:30 PM",
  },
  {
    id: "sat-dinner",
    day: "Saturday",
    dayIndex: 5,
    mealType: "dinner",
    items: ["Ragi wheat dosa", "Chutney", "Sambar", "Karamani salad"],
    price: 130,
    timing: "7:00 PM",
  },
];

export function getMealsByDay(day: string): MealItem[] {
  return MENU.filter((m) => m.day === day);
}

export function getMealsByType(mealType: MealType): MealItem[] {
  return MENU.filter((m) => m.mealType === mealType);
}

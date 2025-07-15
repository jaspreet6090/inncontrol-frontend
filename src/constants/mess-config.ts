export const days: TDay[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

export const mealTypes: Exclude<keyof TDailyMeal, "notes">[] = [
  "breakfast",
  "lunch",
  "dinner",
];

export const getDefaultDailyMeal = (): TDailyMeal => ({
  breakfast: { time: "", options: {} },
  lunch: { time: "", options: {} },
  dinner: { time: "", options: {} },
  notes: "",
});

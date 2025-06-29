export const days: TDay[] = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];
  
  const mealNames = ["breakfast", "lunch", "dinner"] as const;
  
  const timings: Record<string, { start: string; end: string }> = {
    breakfast: { start: "08:00", end: "09:30" },
    lunch: { start: "12:30", end: "14:00" },
    dinner: { start: "19:30", end: "21:00" },
  };
  
  const generateMealEntry = (type: TMealType): TMealEntry => ({
    type,
    options:
      type === "veg"
        ? ["Paneer", "Dal", "Chapati"]
        : ["Chicken", "Egg Curry", "Rice"],
  });
  
  const generateMeal = (name: string): TMeal => ({
    name,
    description: `${name} includes veg and non-veg options`,
    timing: timings[name],
    entries: [generateMealEntry("veg"), generateMealEntry("non-veg")],
    status: "active",
  });
  
  export const dummyMessSchedule: TMessSchedule[] = days.map((day) => {
    if (day === "sunday") {
      return {
        day,
        meals: [],
      };
    }
  
    return {
      day,
      meals: mealNames.map((mealName) => generateMeal(mealName)),
    };
  });
  
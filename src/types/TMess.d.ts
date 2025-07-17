type TDay =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";


type TMealDetailSchema = {
  time: string; // e.g., "08:00 AM - 09:00 AM"
  options: {
    veg?: {
      food: string; // e.g., "Vegetable Curry"
      preferences: string[]; // e.g., ["Spicy", "Less Oil"]
    };
    nonVeg?: {
      food: string; // e.g., "Chicken Curry"
      preferences: string[]; // e.g., ["Spicy", "Less Oil"]
    };
  };
};

type TDailyMeal = {
  breakfast: TMealDetailSchema;
  lunch: TMealDetailSchema;
  dinner: TMealDetailSchema;
  notes: string;
};

type TMessMenu = {
  _id?: string;
  propertyId: string;
  weeklyMenu: {
    [day in TDay]?: TDailyMeal
  };
};

type TPricingOptions = {
  monthly?: number;
  yearly?: number;
}


type TMessPricing = {
  veg: TPricingOptions;
  nonVeg: TPricingOptions;
  jain: TPricingOptions;
}
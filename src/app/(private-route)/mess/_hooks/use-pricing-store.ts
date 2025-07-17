import { create } from "zustand";

export type MealOption = "veg" | "nonVeg" | "jain";
export type PlanOption = "monthly" | "yearly";



type TPricingStore = {
  isDailogOpen: boolean;
  setIsDailogOpen: (open: boolean) => void;
} & {mealPricing: TMessPricing,setMealPricing: (pricing: TMessPricing) => void};

const usePricingStore = create<TPricingStore>((set) => ({
  isDailogOpen: false,
  setIsDailogOpen: (open) => set({ isDailogOpen: open }),
  mealPricing: { veg: {}, nonVeg: {}, jain: {} },
  setMealPricing: (pricing) => set({ mealPricing: pricing }),
}));

export default usePricingStore;

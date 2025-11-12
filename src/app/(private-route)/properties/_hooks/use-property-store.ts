import { create } from "zustand";

type PropertyStore = {
    property: TProperty;
    setProperty: (property: TProperty) => void;
  };

export const usePropertyStore = create<PropertyStore>((set) => ({
  property: {} as TProperty,
  setProperty: (property: TProperty) => set({ property }),
}));

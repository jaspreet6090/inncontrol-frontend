import { format } from "date-fns";
import { create } from "zustand";

type TMessStore = {
  messMenu: TMessMenu;
  setMessMenu: (menu: TMessMenu) => void;
  selectedDay: TDay;
  setSelectedDay: (day: TDay) => void;
  isEditing: boolean; // Optional: to track if the menu is being edited
  setIsEditing: (editing: boolean) => void; // Optional setter for editing state
};

export const useMessStore = create<TMessStore>((set) => ({
  messMenu: {
    propertyId: "",
    weeklyMenu: {},
  },
  setMessMenu: (menu) => set({ messMenu: menu }),
  selectedDay: format(new Date(), "EEEE").toLowerCase() as TDay, // Default selected day
  setSelectedDay: (day) => set({ selectedDay: day }),
  isEditing: false, // Default editing state
  setIsEditing: (editing) => set({ isEditing: editing }),
}));

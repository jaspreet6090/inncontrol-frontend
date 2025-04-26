import { create } from "zustand";

interface StoreRoom {
  roomNumber: string;
  totalBeds: number;
  rentType: "shared" | "private";
  depositAmount: number;
  sharedRentPerBed: number;
  privateRoomRent: number;
  availableBeds: number;
  amenities: string[];
  images: string[];
  url: string;
  label: string;
}
type RoomStore = {
  room: StoreRoom;
  setRoom: (room: StoreRoom) => void;
  reset: () => void;
};

export const useRoomStore = create<RoomStore>((set) => ({
  room: {
    roomNumber: "",
    totalBeds: 0,
    rentType: "shared",
    depositAmount: 0,
    sharedRentPerBed: 0,
    privateRoomRent: 0,
    availableBeds: 0,
    amenities: [],
    images: [],
    url: "",
    label: "",
  } as StoreRoom,
  setRoom: (room: StoreRoom) => set({ room }),
  reset: () =>
    set({
      room: {
        roomNumber: "",
        totalBeds: 0,
        rentType: "shared",
        depositAmount: 0,
        sharedRentPerBed: 0,
        privateRoomRent: 0,
        availableBeds: 0,
        amenities: [],
        images: [],
        url: "",
        label: "",
      } as StoreRoom,
    }),
}));

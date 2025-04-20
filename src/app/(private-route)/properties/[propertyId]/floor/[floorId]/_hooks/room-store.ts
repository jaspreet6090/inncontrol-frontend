import {create} from "zustand";

type RoomStore = {
    room: TRoom;
    setRoom: (room: TRoom) => void;
};

export const useRoomStore = create<RoomStore>((set) => ({
    room: {
      _id: "",
      propertyId: "",
      floorId: "",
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
    } as TRoom,
    setRoom: (room: TRoom) => set({ room }),
  }));

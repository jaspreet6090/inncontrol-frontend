"use client";
import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export type TRoomOccupancy = {
  roomId: string;
  roomNumber: string;
  totalBeds: number;
  availableBeds: number;
  occupiedBeds: number;
  floorId: string;
  floorNumber: number;
  floorName: string;
  rentType: "shared" | "private";
  rentPerBed: number;
  bedId?: string;
};
interface Response {
  data: {
    rooms: TRoomOccupancy[];
    floors: {
      _id: string;
      floorNumber: number;
      floorName: string;
    }[];
  };

  currentPage: number;
  totalPages: number;
  totalRooms: number;
}
export default function useGetRoomwiseOccupancy(
  floorId?: string,
  page: number = 1
) {
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
  return useQuery({
    queryKey: ["roomwise-occupancy", floorId, page],
    queryFn: async () => {
      const response = await request<Response>({
        url: "property/room-wise-occupancy",
        params: {
          floorId,
          page,
          propertyId
        },
      });
      return response;
    },
    //keep previous data when refetching
    placeholderData: keepPreviousData,
  });
}

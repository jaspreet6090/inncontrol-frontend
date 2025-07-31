"use client";
import request from "@/helpers/request";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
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
  const currentUser = useGetCurrentUser();
  return useQuery({
    queryKey: ["roomwise-occupancy", floorId, page],
    queryFn: async () => {
      const response = await request<Response>({
        url: "property/room-wise-occupancy",
        params: {
          floorId,
          page,
          propertyId: currentUser.data?.propertyId,
        },
      });
      return response;
    },
    //keep previous data when refetching
    placeholderData: keepPreviousData,
  });
}

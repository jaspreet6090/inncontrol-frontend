"use client";
import request from "@/helpers/request";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

interface Response {
  data: {
    totalBeds: number;
    roomNumber: string;
    occupiedBeds: number;
    _id: string;
    availableBeds: number;
  }[];
  currentPage: number;
  totalPages: number;
  totalRooms: number;
}
export default function useGetRoomwiseOccupancy(
  roomId?: string,
  page: number = 1
) {
  const currentUser = useGetCurrentUser();
  return useQuery({
    queryKey: ["roomwise-occupancy", roomId, page],
    queryFn: async () => {
      const response = await request<Response>({
        url: "property/room-wise-occupancy",
        params: {
          roomId,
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

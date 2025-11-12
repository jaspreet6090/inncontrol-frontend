"use client";
import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";

export default function useGetRooms(floorId: string) {
  return useQuery({
    queryKey: ["rooms", floorId],
    queryFn: async () => {
      const response = await request<TRoom[]>({
        url: `/get-rooms/${floorId}`,
      });
      return response;
    },
  });
}

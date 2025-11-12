"use client";
import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";

export default function useGetBeds(roomId: string) {
  return useQuery({
    queryKey: ["beds", roomId],
    queryFn: async () => {
      const response = await request<ApiResponse<TBed[]>>({
        url: `/get-beds/${roomId}`,
      });
      return response.data;
    },
  });
}

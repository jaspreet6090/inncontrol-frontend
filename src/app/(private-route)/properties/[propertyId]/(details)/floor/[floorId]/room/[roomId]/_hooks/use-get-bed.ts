"use client";
import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { useQuery } from "@tanstack/react-query";

export default function useGetBeds(roomId: string) {
  const propertyId = usePropertyIdStore((state) => state.propertyId);
  return useQuery({
    queryKey: ["beds", roomId],
    queryFn: async () => {
      const response = await request<ApiResponse<TBed[]>>({
        url: `/get-beds/${roomId}`,
        params: { propertyId },
      });
      return response.data;
    },
  });
}

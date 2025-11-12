"use client";
import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";

export default function useGetFloor(floorId: string) {
  return useQuery({
    queryKey: ["floor", floorId],
    queryFn: async () => {
      const response = await request<TFloor>({
        url: `/get-floor/${floorId}`,
      });
      return response;
    },
  });
}

"use client";
import { useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

export const useGetCurrentUser = () => {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: async (): Promise<TUser> => {
      const res = await request<ApiResponse<TUser>>({
        url: "/auth/user/current",
      });
      return res.data;
    },
  });
};

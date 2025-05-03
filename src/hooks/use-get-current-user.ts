"use client";
import { useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

export const useGetCurrentUser = () => {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: async () => {
      // if(!document.cookie.includes("token")) return null;
      const res = await request<ApiResponse<TUser>>({
        url: "/auth/user/current",
      });
      if (!res) {
        return null;
      }
      return res.data;
    },
  });
};

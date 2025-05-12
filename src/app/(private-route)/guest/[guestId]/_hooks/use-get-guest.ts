import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";


export default function useGetGuest(guestId: string) {
  return useQuery({
    queryKey: ["guest", guestId],
    queryFn: async () => {
      const response = await request<ApiResponse<TGuestUser>>({
        url: `profile/get/user/${guestId}`,
        // params: {
        //   userId: guestId,
        // },
      });
      return response.data;
    },
  });
}

import { useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

export default function useGetAllAnnouncements(propertyId: string) {
  return useQuery({
    queryKey: ["announcements"],
    queryFn: () =>
      request({
        url: "/announcements",
        params: {
          propertyId,
        },
      }),
  });
}

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

type Response = {
  total: number;
  page: number;
  hasNextPage: boolean;
  limit: number;
  announcements: TAnnouncement[];
};
export default function useGetAllAnnouncements(
  propertyId: string,
  page: number
) {
  return useQuery({
    queryKey: ["announcements", propertyId, page],
    queryFn: () =>
      request<Response>({
        url: "/announcements",
        params: {
        //   limit: 2,
          page,
          propertyId,
        },
      }),

    placeholderData: keepPreviousData,
  });
}

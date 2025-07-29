import { useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

export default function useGetBedInfo(bedId: string) {
  return useQuery({
    queryKey: ["public-bed-info", bedId],
    queryFn: async () => {
      return await request<TPublicBedInfo>({
        url: `public/assigned-bed`,
        method: "GET",
        params: {
          bedId,
        },
      });
    },
  });
}

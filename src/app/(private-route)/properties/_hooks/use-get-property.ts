import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";

export default function useGetProperty(propertId: string) {
  return useQuery({
    queryKey: ["property", propertId],
    queryFn: async () => {
      const response = await request({
        url: "/get-user-all-property",
        params: {
          propertyId: propertId,
        },
      });
      return response as {
        properties: TProperty[];
        hasProperty: boolean;
        floors: {
          propertyId: TFloor[];
        };
      };
    },
  });
}

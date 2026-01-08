import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { useQuery } from "@tanstack/react-query";

export default function useGetProperty() {
  const propertyId = usePropertyIdStore((state) => state.propertyId);
  return useQuery({
    queryKey: ["property", propertyId],
    queryFn: async () => {
      const response = await request({
        url: "/get-user-property",
        params: {
          propertyId,
        },
      });
      return response as {
        hasProperty: boolean;
        property: TProperty;
      };
    },
  });
}

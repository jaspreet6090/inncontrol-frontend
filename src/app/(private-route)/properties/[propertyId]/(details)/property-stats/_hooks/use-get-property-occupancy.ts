import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { useQuery } from "@tanstack/react-query";

interface data {
  totalBeds: number;
  totalRooms: number;
  occupiedBeds: number;
  propertyId: string;
  availableBeds: number;
}
export default function useGetPropertyOccupancy() {
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
  return useQuery({
    queryKey: ["property-occupancy"],
    queryFn: async () => {
      const response = await request<ApiResponse<data>>({
        url: "property/occupancy",
        params: {
          propertyId
        },
      });
      return response.data;
    },
  });
}

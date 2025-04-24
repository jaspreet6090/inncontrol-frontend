import request from "@/helpers/request";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { useQuery } from "@tanstack/react-query";

interface data {
  totalBeds: number;
  totalRooms: number;
  occupiedBeds: number;
  propertyId: string;
  availableBeds: number;
}
export default function useGetPropertyOccupancy() {
    const currentUser = useGetCurrentUser();
  return useQuery({
    queryKey: ["property-occupancy"],
    queryFn: async () => {
      const response = await request<ApiResponse<data>>({
        url: "property/occupancy",
        params: {
          propertyId: currentUser.data?.propertyId,
        },
      });
      return response.data;
    },
  });
}

import { useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

type TBedInfoResponse = {
  property: {
    _id: string;
    name: string;
    location: string;
  };
  beds: {
    _id: string;
    floorName: string;
    roomNumber: string;
    bedNumber: string;
  }[];
  rooms: {
    _id: string;
    roomNumber: string;
  }[];
  pagination: {
    totalPages: number;
    currentPage: number;
    totalBeds: number;
    limit: number;
  };
};

export default function useGetBedsInfo(propertyId: string, page: number, roomId: string | null) {
  return useQuery({
    queryKey: ["beds-information", propertyId, page, roomId],
    queryFn: async () => {
      return await request<TBedInfoResponse>({
        url: "/beds-information",
        params: {
          propertyId,
          page,
          ...(roomId && { roomId }),
        },
      });
    },  
  });
}

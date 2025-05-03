import request from "@/helpers/request";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

interface Room {
  _id: string;
  roomNumber: string;
}

interface Floor {
  _id: string;
  floorNumber: number;
  rooms: Room[];
}

interface Response {
  data: Floor[];
}

export default function useGuestGetProperty(propertyId: string) {
  return useQuery({
    queryKey: ["guest-property", propertyId],
    queryFn: async () => {
      const response = await request<Response>({
        url: `/properties/${propertyId}/floors`,
      });

      const cleanedData: Floor[] = response.data.map((floor) => ({
        _id: floor._id,
        floorNumber: floor.floorNumber,
        rooms: Array.isArray(floor.rooms)
          ? floor.rooms.map((room) => ({
              _id: room._id,
              roomNumber: room.roomNumber,
            }))
          : [],
      }));

      return cleanedData;
    },
    placeholderData: keepPreviousData,
  });
}

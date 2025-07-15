import { useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";


type TResponse = {
  weeklyMenu: TMessMenu["weeklyMenu"];
  pricing:TMessPricing;
  propertyId: string;
  _id: string;
  updatedAt: string;
}
export default function useGetMess(propertyId: string) {
  return useQuery({
    queryKey: ["messMenu"],
    queryFn: async () => {
      return await request<TResponse>({
        url: `/mess-menus`,
        params: {
          propertyId,
        }
      });
    },
  });
}

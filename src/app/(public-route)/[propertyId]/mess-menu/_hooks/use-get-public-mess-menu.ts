import { useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

type TReposnse = {
  property: {
    _id: string;
    name: string;
    location: string;
  };
  menu: {
    weeklyMenu: TMessMenu["weeklyMenu"];
    pricing: TMessPricing;
    propertyId: string;
    _id: string;
    updatedAt: string;
  };
};

export default function useGetPublicMessMenu(propertyId: string) {
  return useQuery({
    queryKey: ["public-mess-menu", propertyId],
    queryFn: () => {
      return request<TReposnse>({
        url: `/mess-menus/public`,
        params: {
          propertyId,
        },
      });
    },
  });
}

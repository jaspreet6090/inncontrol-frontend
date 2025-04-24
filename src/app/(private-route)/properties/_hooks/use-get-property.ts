import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";

export default function useGetProperty(propertId: string) {

    return useQuery({
        queryKey: ["property"],
        queryFn: async () => {
            const response = await request({
                url: "/get-user-property",
                params: {
                    propertyId: propertId
                }
            })
            return response as {
                property: TProperty
                hasProperty: boolean
                floors: TFloor[]
            }
        },
    });
}
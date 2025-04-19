import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";

export default function useAddFloor() {
    const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (propertId: string) => {
      const response = await request({
        url: "/add/floor",
        method: "POST",
        data: {
          propertyId: propertId,
          totalRooms: 0,
        },
      });
      return response;
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess: (data) => {
      toast.dismiss();
      toast.success("Floor added successfully");
      queryClient.invalidateQueries({ queryKey: ["property"] });
    },
    onError: (error) => {
        toast.dismiss();
      toast.error(parseError(error));
    },
  });
}

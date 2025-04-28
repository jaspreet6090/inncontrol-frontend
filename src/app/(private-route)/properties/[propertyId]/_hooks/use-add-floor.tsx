import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";

export default function useAddFloor() {
    const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ propertyId, floorName }: { propertyId: string, floorName: string }) => {
      const response = await request({
        url: "/add/floor",
        method: "POST",
        data: {
          propertyId,
          floorName,
          totalRooms: 0,
        },
      });
      return response;
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess: () => {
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

import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";

export default function useEditFloor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      propertyId,
      floor,
    }: {
      propertyId: string;
      floor: TFloor;
    }) => {
      const response = await request({
        url: `/floors/${floor._id}`,
        method: "PATCH",
        data: {
          propertyId,
          floorName: floor.floorName,
          floorNumber: floor.floorNumber,
        },
      });
      return response;
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess: () => {
      toast.dismiss();
      toast.success("Floor updated successfully");
      queryClient.invalidateQueries({ queryKey: ["property"] });
    },
    onError: (error) => {
      toast.dismiss();
      toast.error(parseError(error));
    },
  });
}

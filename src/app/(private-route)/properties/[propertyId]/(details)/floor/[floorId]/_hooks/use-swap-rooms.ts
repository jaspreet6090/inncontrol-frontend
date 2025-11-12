import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { toast } from "sonner";

export default function useSwapRooms(propertyId: string, floorId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { roomId1: string; roomId2: string }) => {
      return await request({
        url: `swap-room-sort`,
        method: "POST",
        params: { propertyId },
        data,
      });
    },
    onMutate: () => toast.loading("Swapping rooms...", { id: "swap-rooms" }),
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ["rooms", floorId] });
      toast.success("Rooms swapped", { id: "swap-rooms" });
    },
    onError: (error) => {
      const message = parseError(error);
      toast.error(message, { id: "swap-rooms" });
    },
  });
}

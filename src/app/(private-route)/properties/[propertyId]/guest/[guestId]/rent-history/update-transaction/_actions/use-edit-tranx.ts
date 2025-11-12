import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { toast } from "sonner";

export default function useEditTranx(
  propertyId: string,
  guestId: string,
  tranxId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (amount: number) => {
      return await request({
        url: `/transactions/edit`,
        method: "PATCH",
        params: { id: tranxId, propertyId },
        data: { amount },
      });
    },
    onMutate: () =>
      toast.loading("Updating transaction...", { id: "update-tranx" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rent-history", guestId] });
      toast.success("Transaction updated successfully!", {
        id: "update-tranx",
      });
    },
    onError: (error) => {
      const message = parseError(error);
      toast.error(message, { id: "update-tranx" });
    },
  });
}

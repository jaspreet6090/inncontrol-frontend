import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { toast } from "sonner";

export default function useDeleteTranx(propertyId: string, guestId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tranxId: string) => {
      return await request({
        url: `/transactions/delete`,
        method: "DELETE",
        params: { id: tranxId, propertyId },
      });
    },
    onMutate: () =>
      toast.loading("Deleting transaction...", { id: "delete-tranx" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rent-history", guestId] });
      toast.success("Transaction deleted successfully!", {
        id: "delete-tranx",
      });
    },
    onError: (error) => {
      const message = parseError(error);
      toast.error(message, { id: "delete-tranx" });
    },
  });
}

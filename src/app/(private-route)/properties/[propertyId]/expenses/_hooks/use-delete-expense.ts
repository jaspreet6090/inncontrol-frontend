import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";

export default function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (expenseId: string) => {
      return await request({
        url: `/expense/${expenseId}`,
        method: "DELETE",
      });
    },

    onMutate: () => toast.loading("Please wait"),
    onSuccess: () => {
      toast.dismiss();
      toast.success("Expense deleted successfully");
      queryClient.refetchQueries({ queryKey: ["expenses"] });
    },

    onError: (error, _, id) => {
      console.log(error);
      toast.error(parseError(error), { id });
    },
  });
}

import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import z from "zod";
import { useTransactionStore } from "./use-transaction-store";
import { toast } from "sonner";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";

const validator = z.object({
  amount: z.coerce.number(),
  categoryId: z.string(),
  categoryName: z.string(),
  tenantId: z.string(),
  dueDate: z.date(),
});

export default function useAddTransaction(
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
) {
  const queryClient = useQueryClient();
  const currentUser = useGetCurrentUser();

  return useMutation({
    mutationFn: async () => {
      const validatedData = await validator.parseAsync(
        useTransactionStore.getState().transaction
      );

      return await request({
        method: "POST",
        url: "add/dues",
        data: { ...validatedData, propertyId: currentUser.data?.propertyId },
      });
    },
    onMutate: () => toast.loading("Please wait...", { id: "add-transaction" }),
    onSuccess: () => {
      toast.success("Transaction Added Successfully", { id: "add-transaction" });
      queryClient.refetchQueries({ queryKey: ["dues"] });
      setOpen(false);
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "add-transaction" });
    },
  });
}

"use client";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { useFinanceStore } from "./use-finance-store";
import { toast } from "sonner";

const validator = z.object({
  date: z.date(),
  type: z.enum(["income", "expense"]),
  amountType: z.enum(["fixed", "variable"]),
  amount: z.coerce.number(),
  description: z
    .string()
    .min(4, {
      message: "Min. 4 Characters required",
    })
    .optional(),
  category: z.string(),
  categoryId: z.string(),
});
export default function useAddFinance(setOpen: (open: boolean) => void) {
  const currentUser = useGetCurrentUser();
  const propertyId = currentUser.data?.propertyId ?? "";
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const data = await validator.parseAsync(
        useFinanceStore.getState().finance
      );
      return request({
        method: "POST",
        url: "finance/add",
        data: {
          ...data,
          propertyId,
        },
      });
    },
    onMutate: () => toast.loading("Please wait", { id: "add-finance" }),
    onSuccess: () => {
      toast.dismiss();
      toast.success("Finance Entry Added Successfully", { id: "add-finance" });
      queryClient.refetchQueries({ queryKey: ["all-finances"] });
      setOpen(false);
      useFinanceStore.getState().resetFinance();
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "add-finance" });
    },
  });
}

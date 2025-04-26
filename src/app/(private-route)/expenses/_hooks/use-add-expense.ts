import { useMutation } from "@tanstack/react-query";
import request from "@/helpers/request";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { z } from "zod";
import { useExpenseStore } from "./use-expense-store";


const validator = z.object({
  billImage: z.object({
    preview: z.string().url(), // make sure it's a valid URL
    file: z.any().transform((val) => (Array.isArray(val) ? val[0] : val)),
  }),
  categoryId: z.string().min(1, "Category is required"),
  date: z.coerce.date(), // coerce date also works better for form inputs
  paidTo: z.string().min(1, "Paid To is required"),
  description: z.string().min(1, "Description is required"),
  collectionMode: z.string().min(1, "Collection Mode is required"),
  amount: z.coerce.number().min(1, "Amount must be greater than 0"),
});

export default function useAddExpense(
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
) {
  return useMutation({
    mutationFn: async () => {
      const data = await validator.parseAsync(
        useExpenseStore.getState().expense
      );

      const formData = new FormData();
      formData.append("billImage", data.billImage.file);
      formData.append("categoryId", data.categoryId);
      formData.append("date", data.date.toISOString());
      formData.append("paidTo", data.paidTo);
      formData.append("description", data.description);
      formData.append("collectionMode", data.collectionMode);
      formData.append("amount", data.amount.toString());

      const response = await request({
        url: "/expense/add",
        method: "POST",
        data: formData,
      });

      console.log(response);
    },

    onMutate: () => toast.loading("Please wait"),
    onSuccess: () => {
      toast.dismiss();
      toast.success("Expense added successfully");
      setOpen(false);
      useExpenseStore.getState().resetExpense();
      
    },

    onError: (error, _, id) => toast.error(parseError(error), { id }),
  });
}

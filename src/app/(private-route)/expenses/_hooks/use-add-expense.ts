import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { z } from "zod";
import { useExpenseStore } from "./use-expense-store";

const validator = z.object({
  billImage: z
    .object({
      preview: z.string().url(), // make sure it's a valid URL
      file: z.any().transform((val) => (Array.isArray(val) ? val[0] : val)),
    })
    .optional(),
  categoryId: z.string().min(1, "Category is required"),
  date: z.coerce.date(),
  paidTo: z.string().min(1, "Paid To is required"),
  description: z.string().min(1, "Description is required"),
  collectionMode: z.string().min(1, "Collection Mode is required"),
  amount: z.coerce.number().min(1, "Amount must be greater than 0"),
  customCategoryName: z.string().min(3).optional(),
});

const handleDateAdjustment = (localDate: Date): Date => {
  // Ensure the date is set to midnight (local time) for date consistency
  const adjustedDate = new Date(
    Date.UTC(localDate.getFullYear(), localDate.getMonth(), localDate.getDate())
  );

  return adjustedDate;
};

export default function useAddExpense(
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      console.log(useExpenseStore.getState().expense.date.toISOString());
      const data = await validator.parseAsync(
        useExpenseStore.getState().expense
      );

      const localDate = new Date(data.date); // Get the local date from the state
      const adjustedDate = handleDateAdjustment(localDate); // Adjust to UTC midnight
      const formData = new FormData();

      if (data.billImage?.file) {
        formData.append("billImage", data.billImage.file);
      }
      if (data.customCategoryName) {
        formData.append("customCategoryName", data.customCategoryName);
      }
      formData.append("categoryId", data.categoryId);

      formData.append("date", adjustedDate.toISOString());
      formData.append("paidTo", data.paidTo);
      formData.append("description", data.description);
      formData.append("collectionMode", data.collectionMode);
      formData.append("amount", data.amount.toString());

      console.log(
        "Form Data",
        Object.fromEntries(
          formData
            .entries()
            .map(([key, value]) => [
              key,
              value instanceof File ? value.name : value,
            ])
        )
      );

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
      queryClient.refetchQueries({ queryKey: ["expenses"] });
      queryClient.refetchQueries({ queryKey: ["expense-metrics"] });
    },

    onError: (error, _, id) => {
      console.log(error);
      toast.error(parseError(error), { id });
    },
  });
}

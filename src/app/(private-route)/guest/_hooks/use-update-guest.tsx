"use client";
import z from "zod";
import { toast } from "sonner";
import { useGuestStore } from "./useGuestStore";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";

const validator = z
  .object({
    paidAmount: z.coerce.number(),
    pendingAmount: z.coerce.number(),
  })
  .refine((data) => data.paidAmount <= data.pendingAmount, {
    message: "Paid Amount should be less than or equal to pending amount",
  });

export default function useUpdateGuest({
  _id,
  setOpen,
}: {
  _id: string;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      console.log("Data Gues", useGuestStore.getState().guestData);
      const data = await validator.parseAsync(
        useGuestStore.getState().guestData
      );
      console.log("Amount", data);

      const response = await request({
        url: `update/assigned-tenants/${_id}`,
        method: "PATCH",
        data: {
          paidAmount: data?.paidAmount,
        },
      });

      return response;
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess() {
      toast.dismiss();
      toast.success("Transaction added successfully");
      setOpen(false);
      queryClient.invalidateQueries({ queryKey: ["assignedTenants"] });
      queryClient.invalidateQueries({ queryKey: ["rent-history"] });
    },
    onError: (error, _, id) => toast.error(parseError(error), { id }),
  });
}

"use client";
import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { z } from "zod";
import { TenantStore, useAddTenantStore } from "./add-tenant-store";
import { handleDateAdjustment } from "@/helpers/date-adjustment";

interface TData {
  bedId: string;
  name: string;
  email?: string;
  phoneNumber: string;
  paidAmount: number;
  paymentMethod: "Online" | "Cash" | "UPI";
  discountAmount: number;
  joinDate: Date;
  securityAmount: number;
}

const validator = z.object({
  bedId: z.string(),
  paidAmount: z.coerce.number(),
  paymentMethod: z.enum(["Cash", "Online", "UPI"]),
  discountAmount: z.coerce.number().optional(),
  joinDate: z.date(),
  securityAmount: z.coerce.number().optional(),
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .regex(/^91[6-9][0-9]{9}$/, {
      message: "Please enter a valid phone number",
    }),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format").optional(),
});

export const useAssignBed = ({
  roomId,
  setOpen,
}: {
  roomId: string;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: TData) => {
      const validatedData = await validator.parseAsync(data);

      const adjustedDate = handleDateAdjustment(data.joinDate);

      const res = await request<ApiResponse<TBed>>({
        url: `/add-tenant`,
        method: "POST",
        data: { ...validatedData, joinDate: adjustedDate.toISOString() },
      });
      return res;
    },
    onSuccess: () => {
      toast.dismiss();
      toast.success("Bed assigned successfully");
      useAddTenantStore.getState().setTenant({} as TenantStore);
      queryClient.refetchQueries({ queryKey: ["beds", roomId] });
      queryClient.refetchQueries({ queryKey: ["assignedTenants"] });
      queryClient.refetchQueries({ queryKey: ["rooms"] });
      queryClient.refetchQueries({ queryKey: ["roomwise-occupancy"] });
      setOpen(false);
    },
    onError: (error) => {
      toast.dismiss();
      toast.error(parseError(error));
    },
  });
};

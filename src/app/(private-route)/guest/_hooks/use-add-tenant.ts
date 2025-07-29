"use client";
import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { z } from "zod";

interface TData {
  name: string;
  email?: string;
  phoneNumber: string;
}

const validator = z.object({
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .regex(/^91[6-9][0-9]{9}$/, {
      message: "Please enter a valid phone number",
    }),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email format").optional(),
});

export const useAddTenant = (setData: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: TData) => {
      const validatedData = await validator.parseAsync(data);

      const res = await request<ApiResponse<TBed>>({
        url: `/add-tenant`,
        method: "POST",
        data: validatedData,
      });
      return res;
    },
    onMutate: () => toast.loading("Please wait...", { id: "add-tenant" }),
    onSuccess: () => {
      toast.success("Guest added successfully", { id: "add-tenant" });
      queryClient.refetchQueries({ queryKey: ["assignedTenants"] });
      queryClient.refetchQueries({ queryKey: ["all-guests"] });
      setData();
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "add-tenant" });
    },
  });
};

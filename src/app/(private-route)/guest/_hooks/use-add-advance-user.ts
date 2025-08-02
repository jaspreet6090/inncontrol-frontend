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
  notes?: string;
  advancePaidAmount: number;
  propertyId: string;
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
  notes: z.string().min(1, "Notes are required").optional(),
  advancePaidAmount: z
    .number()
    .min(0, "Advance paid amount must be a positive number"),
  propertyId: z.string().min(1, "Property ID is required"),
});

export const useAddAdvanceUser = (setData: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: TData) => {
      const validatedData = await validator.parseAsync(data);

      const res = await request<ApiResponse<TBed>>({
        url: `advance-user/add`,
        method: "POST",
        data: validatedData,
      });
      return res;
    },
    onMutate: () => toast.loading("Please wait...", { id: "add-advance-user" }),
    onSuccess: () => {
      toast.success("Guest added successfully", { id: "add-advance-user" });
      queryClient.refetchQueries({ queryKey: ["advance-users"] });
      setData();
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "add-advance-user" });
    },
  });
};

"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { z } from "zod";
import { propertyType } from "@/constants/config";
import { usePropertyStore } from "./use-property-store";
import { toast } from "sonner";

const validator = z.object({
  name: z.string().min(3),
  location: z.string().min(3),
  address: z.string().optional(),
  pincode: z.string().optional(),
  city: z.string().optional(),
  type: z.enum(propertyType as [string, ...string[]]),
  maintenance: z
    .object({
      isOngoing: z.boolean(),
      description: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    })
    .optional(),
  email: z.string().email(),
});

export default function useEditProperty(
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const data = await validator.parseAsync(
        usePropertyStore.getState().property
      );

      const response = await request<TProperty>({
        url: `/property/${usePropertyStore.getState().property._id}`,
        method: "PATCH",
        data: {
          ...data,
          propertyId: usePropertyStore.getState().property._id,
        },
      });
      return response;
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess() {
      toast.dismiss();
      toast.success("Property updated successfully");
      queryClient.invalidateQueries({ queryKey: ["property"] });
      setOpen?.(false);
    },
    onError: (error, _, id) => toast.error(parseError(error), { id }),
  });
}

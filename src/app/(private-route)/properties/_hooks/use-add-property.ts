"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import { z } from "zod";
import { floorOptions, propertyType } from "@/constants/config";
import { usePropertyStore } from "./use-property-store";
import { toast } from "sonner";

const validator = z.object({
  name: z.string().min(3),
  location: z.string().min(3),
  totalFloors: z.number().refine((val) => floorOptions.includes(val), {
    message: `Total floors must be one of: ${floorOptions.join(", ")}`,
  }),
  type: z.enum(propertyType as [string, ...string[]]),
  email: z.string().email(),
  
});

export default function useAddProperty(setOpen: React.Dispatch<React.SetStateAction<boolean>>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const data = await validator.parseAsync(
        usePropertyStore.getState().property
      );

      const response = await request<TProperty>({
        url: "add/properties",
        method: "POST",
        data,
      });
      return response;
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess() {
      toast.dismiss();
      toast.success("Property added successfully");
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
      queryClient.invalidateQueries({ queryKey: ["property"] });
      
      usePropertyStore.getState().setProperty({
        name: "",
        location: "",
        totalFloors: 0,
        type: undefined,
      } as TProperty);

      setOpen(false);
    },
     onError: (error, _, id) => toast.error(parseError(error), { id }),
    
  });
}

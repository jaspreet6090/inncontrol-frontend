"use client";
import request from "@/helpers/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { z } from "zod";
import { TenantStore, useAddTenantStore } from "./add-tenant-store";

interface TData  {
    userId: string;
    bedId: string;
    paidAmount: number;
    paymentMethod: "Online" | "Cash" | "UPI";
    discountAmount: number;
    joinDate: Date
}

const validator = z.object({
    userId: z.string(),
    bedId: z.string(),
    paidAmount: z.coerce.number(),
    paymentMethod: z.enum(["Cash", "Online", "UPI"]),
    discountAmount: z.coerce.number().optional(),
    joinDate: z.date()
});

export const useAssignBed = ({roomId,setOpen}: {roomId: string, setOpen: React.Dispatch<React.SetStateAction<boolean>>}) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: TData) => {
            const validatedData = await validator.parseAsync(data);
            const res = await request<ApiResponse<TBed>>({
                url: `/assign-bed`,
                method: "POST",
                data: validatedData,
            });
            return res;
        },
        onSuccess: () => {
            toast.success("Bed assigned successfully");
            useAddTenantStore.getState().setTenant({} as TenantStore);
            queryClient.refetchQueries({ queryKey: ["beds", roomId] });
            queryClient.refetchQueries({ queryKey: ["rooms"] });
            setOpen(false);
        },
        onError: (error) => {
            toast.error(parseError(error));
        },
    });
};
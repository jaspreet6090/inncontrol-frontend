import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";
import usePricingStore from "./use-pricing-store";
import { toast } from "sonner";

export default function useUpdatePricing(id:string){
    const queryClient = useQueryClient();
    const {setIsDailogOpen,mealPricing} = usePricingStore();
    return useMutation({
        mutationFn: async ()=>{
            return await request({
                url:`/mess-menus/${id}/pricing`,
                method:"PUT",
                data:mealPricing
            })
        },
        onMutate:()=> toast.loading("Please wait",{id:"update-pricing"}),
        onSuccess:()=>{
            toast.dismiss();
            toast.success("Pricing updated successfully",{id:"update-pricing"});
            queryClient.refetchQueries({queryKey:["messMenu"]});
            setIsDailogOpen(false);
        },
        onError:(error)=>{
            toast.dismiss();
            toast.error(parseError(error),{id:"update-pricing"});
        }
    })
}
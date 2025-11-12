import { Button } from "@/components/ui/button";
import { Dialog, DialogHeader, DialogTitle, DialogTrigger, DialogContent, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogDescription } from "@radix-ui/react-dialog";
import { Pencil } from "lucide-react";
import usePricingStore, { MealOption, PlanOption } from "../_hooks/use-pricing-store";
import useUpdatePricing from "../_hooks/use-update-pricing";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";


const fields: MealOption[] = ["veg", "nonVeg", "jain"]
const options: PlanOption[] = ['monthly', 'yearly']

export default function UpdatePricing({ menuId, prevPricing }: { menuId: string, prevPricing?: TMessPricing, }) {
    const { isDailogOpen, setIsDailogOpen, mealPricing, setMealPricing } = usePricingStore();
    const updatePricing = useUpdatePricing(menuId)
    const symbol = useUserCurrencySymbol()
    return (
        <Dialog open={isDailogOpen} onOpenChange={(e) => {
            if (prevPricing) setMealPricing(prevPricing);
            setIsDailogOpen(e);
        }}>
            <DialogTrigger asChild>
                <Button> <Pencil /> Update</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Update Pricing</DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground">Update your pricing plan here. You can change your plan any time on the settings page.</DialogDescription>
                </DialogHeader>
                <form className=" divide-y" onSubmit={(e) => { e.preventDefault(); updatePricing.mutate() }}>
                    {
                        fields.map((field) => (
                            <div key={field} className="py-4">
                                <p className="capitalize font-semibold">{field}</p>
                                <div className="grid grid-cols-2 gap-4 mt-2">
                                    {
                                        options.map((option) => (
                                            <div className="" key={option + field}>
                                                <Label htmlFor={field} className="capitalize">{option}</Label>
                                                <div className="relative">
                                                    <Input id={field} className="pl-6" type="number" placeholder="0" value={mealPricing[field][option]} onChange={(e) => setMealPricing({ ...mealPricing, [field]: { ...mealPricing[field], [option]: e.target.value } })} />
                                                    <span className="absolute left-2 top-1/2 -translate-y-1/2" >{symbol}</span>
                                                </div>
                                            </div>
                                        ))
                                    }
                                </div>
                            </div>
                        ))
                    }

                    <div className="py-4 grid grid-cols-2 gap-4">
                        <DialogClose asChild>
                            <Button disabled={updatePricing.isPending} variant={"outline"}>Cancel</Button>

                        </DialogClose>
                        <Button disabled={updatePricing.isPending} >Update</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import useQuickAssignStore from "./_hooks/use-quick-assign-store";
import EnterTenantDetailTab from "./components/enter-tenant-detail-tab";
import SelectBedTab from "./components/select-bed-tab";

export default function QuickAssignTenantDialog({ children, propertyId, userDetails }: {
    children: React.ReactNode,
    propertyId: string,
    userDetails: {
        name: string;
        email?: string;
        phoneNumber: string;
        advancePaidAmount: number;
    }
}) {

    console.log(userDetails);
    const { currentStep, open, setOpen, setTenantDetails, tenantDetails, setBedDetails, setCurrentStep } = useQuickAssignStore();
    return (
        <Dialog open={open} onOpenChange={(e) => {
            const phone = userDetails.phoneNumber
            setOpen(e)
            setCurrentStep(1)
            setBedDetails({
                propertyId,

            })
            setTenantDetails({
                ...tenantDetails,
                name: userDetails.name,
                email: userDetails.email ?? undefined,
                phoneNumber: phone.startsWith('+') ? phone : `+${phone.replace(/\s+/g, '')}`,
                securityAmount: userDetails.advancePaidAmount,
            })
        }}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="sm:max-w-[50%] max-w-[95%] overflow-y-auto ">
                <DialogHeader>
                    <DialogTitle>Assign Tenant</DialogTitle>
                    <DialogDescription>
                        Quick assign tenant by selecting a bed and adding tenant details
                    </DialogDescription>
                </DialogHeader>



                <div className="max-h-[50dvh] overflow-auto">
                    {
                        currentStep === 1 && <SelectBedTab propertyId={propertyId} />
                    }
                    {
                        currentStep === 2 && <EnterTenantDetailTab />
                    }
                </div>
            </DialogContent>
        </Dialog>
    );
}
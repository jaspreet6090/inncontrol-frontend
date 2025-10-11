
import { format } from "date-fns";
import Loader from "@/components/global/loader";
import useGetPublicGuestPassbook from "../_hooks/use-get-public-guest-passbook";
import { cn } from "@/lib/utils";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";



export default function PassbookTable({ tenantId, propertyId }: { tenantId: string, propertyId: string }) {
    const symbol = useUserCurrencySymbol()
    const { data, isLoading } = useGetPublicGuestPassbook(tenantId, propertyId);


    const allData = data?.pages.flatMap(page => page.entries) ?? [];

    return (
        <section className="section-style">
            <h2 className="mb-6">Last Three Month&apos;s Passbook</h2>
            {
                isLoading ? <div className="h-72">
                    <Loader />
                </div> : <section className="space-y-4">
                    {
                        data ? allData.length > 0 ? allData.map((passbook, index) => (
                            <div key={index} className="flex flex-wrap justify-between items-center  py-2 border-b border-muted-foreground">
                                <div className="flex flex-col ">
                                    <p className="text-sm sm:text-base font-medium">{passbook.note ?? "No Note"}</p>
                                    <p className="text-xs md:text-sm text-muted-foreground">{passbook.method}</p>
                                </div>
                                <div className="flex flex-col shrink-0">

                                    <p className={cn(passbook.type === "Paid" ? "text-green-500" : "text-red-500", 'font-semibold text-base sm:text-xl')}> <span className="text-xs">  {passbook.type}</span> {symbol}{passbook.amount}</p>
                                    <p className="text-xs md:text-sm">{format(new Date(passbook.date ?? ""), "dd-MM-yyyy")}</p>

                                </div>
                            </div>
                        ))
                            : <p>No Transactions Found</p> : <p>Unable to fetch data</p>
                    }
                </section>
            }

        </section>
    );
}
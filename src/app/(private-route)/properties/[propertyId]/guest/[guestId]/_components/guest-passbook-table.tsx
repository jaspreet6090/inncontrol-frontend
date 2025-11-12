import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import useGetGuestPassbook from "../_hooks/use-get-guest-passbook";
import { format } from "date-fns";
import ReactTable from "@/components/react-table/table";
import Loader from "@/components/global/loader";
import { Button } from "@/components/ui/button";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";


const columnHelper = createColumnHelper<TGuestPassbook>();



export default function GuestPassbookTable({ tenantId }: { tenantId: string }) {
    const symbol = useUserCurrencySymbol()
    const { data, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = useGetGuestPassbook(tenantId);
    const columns = [
        columnHelper.accessor("date", {
            header: "Date",
            cell: (info) => {
                const value = info.getValue();
                return value ? format(new Date(value), "dd-MM-yyyy") : "-";
            }

        }),
        columnHelper.accessor("type", {
            header: "Type",

            cell: (info) =>
                <p>{info.getValue()}</p>
        }),
        columnHelper.accessor("method", {
            header: "Method",
            cell: (info) => <p className="capitalize">{info.getValue()}</p>,
        }),
        columnHelper.accessor("amount", {
            header: "Amount",
            cell: (info) => <p className="font-semibold">{symbol} {info.getValue()}</p>,
        }),
        columnHelper.accessor("note", {
            header: "Note",
            cell: (info) => info.getValue() ?? "-",
        })
    ] as ColumnDef<TGuestPassbook>[]
    const allPassbookEntries = data?.pages.flatMap((page) => page.data) ?? [];
    return (
        <div>
            {
                isLoading ? <div className="h-72">
                    <Loader />
                </div> : <>

                    <ReactTable columns={columns} data={allPassbookEntries as TGuestPassbook[]} />
                    {
                        hasNextPage && <Button onClick={() => fetchNextPage()} className="block mx-auto mt-4">{isFetchingNextPage ? "Loading..." : "Load More"}</Button>
                    }
                </>
            }

        </div>
    );
}
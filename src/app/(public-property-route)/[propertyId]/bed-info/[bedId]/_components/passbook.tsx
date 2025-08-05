import { ColumnDef, createColumnHelper } from "@tanstack/react-table";

import { format } from "date-fns";
import ReactTable from "@/components/react-table/table";
import Loader from "@/components/global/loader";
import useGetPublicGuestPassbook from "../_hooks/use-get-public-guest-passbook";


const columnHelper = createColumnHelper<TGuestPassbook>();

const columns = [
    columnHelper.accessor("date", {
        header: "Date",
        cell: (info) => info.getValue() ? format(new Date(info.getValue()), "dd-MM-yyyy") : "-",
    }),
    columnHelper.accessor("type", {
        header: "Type",
        cell: (info) =>
            info.getValue().charAt(0).toUpperCase() + info.getValue().slice(1),
    }),
    columnHelper.accessor("method", {
        header: "Method",
        cell: (info) => <p className="capitalize">{info.getValue()}</p>,
    }),
    columnHelper.accessor("amount", {
        header: "Amount",
        cell: (info) => <p className="font-semibold">₹ {info.getValue()}</p>,
    }),
    columnHelper.accessor("note", {
        header: "Note",
        cell: (info) => info.getValue() ?? "-",
    })
] as ColumnDef<TGuestPassbook>[]

export default function PassbookTable({ tenantId, propertyId }: { tenantId: string, propertyId: string }) {
    const { data, isLoading } = useGetPublicGuestPassbook(tenantId, propertyId);
    return (
        <section className="section-style">
            <h2 className="mb-6">Passbook</h2>
            {
                isLoading ? <div className="h-72">
                    <Loader />
                </div> : <ReactTable columns={columns} data={data?.pages.flatMap((page) => page) ?? []} />
            }

        </section>
    );
}
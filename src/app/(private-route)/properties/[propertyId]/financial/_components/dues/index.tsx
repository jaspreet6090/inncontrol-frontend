import { Button } from "@/components/ui/button";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { useCallback, useMemo, useState } from "react";
import ReactTable from "@/components/react-table/table";
import { Badge } from "@/components/ui/badge";
import Loader from "@/components/global/loader";

import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";
import useGetAllDues from "./_hooks/use-get-all-dues";
import Link from "next/link";
import { format } from "date-fns";
import DownloadDueDialog from "./_components/donwload-due-dialog";



const columnHelper = createColumnHelper<TDue>();
export default function Dues({ propertyId }: { propertyId: string }) {
    const symbol = useUserCurrencySymbol()
    const [page, setPage] = useState(1);

    const { data: transactionsData, isLoading } = useGetAllDues(page, propertyId
    );

    const columns = useMemo(() => {
        return [
            columnHelper.accessor("createdAt", {
                header: "Date",
                cell: (info) => format(new Date(info.getValue()), 'dd MMM, yyyy'),
            }),
            columnHelper.accessor("amount", {
                header: "Amount",
                cell: (info) => <p className="font-semibold">{symbol} {info.getValue()}</p>,
            }),
            columnHelper.accessor("tenantName", {
                header: "Tenant",
                cell: (info) => <Link href={`/guest/${info.row.original.tenantId}`} className="text-blue-600  capitalize hover:underline">
                    {info.getValue() || 'N/A'}
                </Link>,
            }
            ),
            columnHelper.accessor("categoryName", {
                header: "Category",
                cell: (info) => info.getValue(),
            }),
            columnHelper.accessor("dueDate", {
                header: "Due Date",
                cell: (info) => format(new Date(info.getValue()), 'dd MMM, yyyy'),
            })
        ];
    }, [symbol]) as ColumnDef<TDue>[];

    // Memoize the table data
    const tableData = useMemo(
        () => transactionsData?.data || [],
        [transactionsData]
    );

    // Handlers for pagination
    const goToPreviousPage = useCallback(() => {
        setPage((prev) => Math.max(prev - 1, 1));
    }, []);

    const goToNextPage = useCallback(() => {
        setPage((prev) => prev + 1);
    }, []);


    if (isLoading) {
        return <Loader />;
    }

    return (
        <section>
            <div className="flex justify-between items-center  mb-4">
                <h2>Dues</h2>
                <DownloadDueDialog propertyId={propertyId} />
            </div>



            <div className="py-4 border-t">
                <ReactTable columns={columns} data={tableData} />

                {/* Pagination */}
                <div className="flex justify-between items-center pt-2">
                    <Button
                        onClick={goToPreviousPage}
                        disabled={!transactionsData?.data || transactionsData.page === 1}
                    >
                        Previous
                    </Button>
                    <Badge variant="secondary" className="text-sm">
                        Page {transactionsData?.page ?? 1} / {transactionsData?.totalPages ?? 1}
                    </Badge>
                    <Button
                        onClick={goToNextPage}
                        disabled={
                            !transactionsData || transactionsData.page === transactionsData.totalPages
                        }
                    >
                        Next
                    </Button>
                </div>
            </div>
        </section>
    );
}

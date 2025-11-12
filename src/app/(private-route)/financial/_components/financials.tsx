
const columnHelper = createColumnHelper<TFinance>();
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { useGetFinanceSummary } from "../_hooks/use-get-finance-summary";
import { PlusCircle, Trash2 } from "lucide-react";
import { useCallback, useMemo } from "react";
import AddFinanceSheet from "./add-finance-sheet";
import useGetAllFinances from "../_hooks/use-get-all-finances";
import Loader from "@/components/global/loader";
import { format } from "date-fns";
import useDeleteFinanceEntry from "../_hooks/use-delete-finance";
import ReactTable from "@/components/react-table/table";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Button } from "@/components/ui/button";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";
export default function Financials({ propertyId }: { propertyId: string }) {
    const symbol = useUserCurrencySymbol()
    const {
        data: entries,
        isLoading,
        hasNextPage,
        fetchNextPage,
        isFetchingNextPage,
    } = useGetAllFinances(propertyId);
    const deleteEntry = useDeleteFinanceEntry();
    const { data: financeSummary, isLoading: financeSummaryLoading } =
        useGetFinanceSummary(propertyId);

    const handleDeleteEntry = useCallback(
        (entryId: string) => {
            if (deleteEntry.isPending) return;
            deleteEntry.mutate(entryId);
        },
        [deleteEntry]
    );

    const columns = useMemo(() => {
        return [
            columnHelper.accessor("createdAt", {
                header: "Date",
                cell: (info) => format(info.getValue() ?? new Date(), "dd-MM-yyyy"),
            }),
            columnHelper.accessor("category", {
                header: "Category",
                cell: (info) => info.getValue(),
            }),

            columnHelper.accessor("amountType", {
                header: "Amt. Type",
                cell: (info) => {
                    return info.getValue() === "fixed" ? "Fixed" : "Variable";
                },
            }),
            columnHelper.accessor("amount", {
                header: "Amount",
                cell: (info) => <p className="font-semibold">{symbol} {info.getValue()}</p>,
            }),
            columnHelper.accessor("type", {
                header: "Type",
                cell: (info) => {
                    return info.getValue() === "income" ? "Income" : "Expense";
                },
            }),
            columnHelper.accessor("description", {
                header: "Description",
                cell: (info) => info.getValue(),
            }),
            columnHelper.display({
                id: "actions",
                header: "Actions",
                cell: (info) => {
                    return (
                        <TooltipProvider>
                            <Tooltip delayDuration={0}>
                                <ConfirmationDialog
                                    onConfirm={() =>
                                        handleDeleteEntry(info.row.original._id ?? "")
                                    }
                                >
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant="destructive"
                                            className="text-sm"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                console.log("Delete", info.row.original);
                                            }}
                                        >
                                            <Trash2 />
                                        </Button>
                                    </TooltipTrigger>
                                </ConfirmationDialog>
                                <TooltipContent side="top" align="end">
                                    <p className="text-xs">Delete this entry</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    );
                },
            }),
        ];
    }, [handleDeleteEntry, symbol]) as ColumnDef<TFinance>[];



    const allEntries = entries?.pages.flatMap((page) => page.entries) || [];
    return (
        <div className="space-y-8">

            <section className="section-style ">
                <h2>Financial Summary</h2>

                <div className=" mt-6">
                    {financeSummaryLoading ? (
                        <Loader />
                    ) : (
                        financeSummary && (
                            <div className="flex gap-8 max-w-full overflow-x-scroll">
                                {/* Total Income Card */}
                                <div className="section-style flex items-start flex-col gap-3 w-80 flex-shrink-0">
                                    <span className="font-bold text-xl lg:text-3xl">
                                        {symbol} {financeSummary.totalIncome}
                                    </span>
                                    <span className="text-base lg:text-lg font-medium">
                                        Total Income {financeSummary.month}
                                    </span>
                                </div>

                                {/* Category-wise Cards */}
                                {financeSummary.categoryWiseCollection.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className="section-style flex items-start flex-col gap-3 w-80 flex-shrink-0"
                                    >
                                        <span className="font-bold text-xl lg:text-3xl">
                                            {symbol} {item.totalAmount}
                                        </span>
                                        <span className="text-base lg:text-lg font-medium">
                                            {item.category}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )
                    )}
                </div>
            </section>


            <div className="section-style ">
                <div className="flex items-center justify-between">

                    <AddFinanceSheet>
                        <Button>
                            <PlusCircle />
                            Add Income
                        </Button>
                    </AddFinanceSheet>
                </div>

                <div className="mt-8">
                    {isLoading ? (
                        <Loader />
                    ) : (
                        <>
                            <ReactTable columns={columns} data={allEntries} />

                            {hasNextPage && (
                                <div className="flex justify-center mt-4">
                                    <Button
                                        onClick={() => fetchNextPage()}
                                        disabled={isFetchingNextPage}
                                    >
                                        {isFetchingNextPage
                                            ? "Loading more..."
                                            : hasNextPage
                                                ? "Load More"
                                                : "Nothing more to load"}
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
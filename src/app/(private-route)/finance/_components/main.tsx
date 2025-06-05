"use client";
import ReactTable from "@/components/react-table/table";
import { Button } from "@/components/ui/button";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { PlusCircle,  Trash2 } from "lucide-react";
import { useCallback, useMemo } from "react";
import AddFinanceSheet from "../_components/add-finance-sheet";
import useGetAllFinances from "../_hooks/use-get-all-finances";
import Loader from "@/components/global/loader";
import { format } from "date-fns";
import useDeleteFinanceEntry from "../_hooks/use-delete-finance";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";

const columnHelper = createColumnHelper<TFinance>();

export default function Main() {
  const { data: entries, isLoading } = useGetAllFinances();
  const deleteEntry = useDeleteFinanceEntry();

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
        cell: (info) => <p className="font-semibold">₹ {info.getValue()}</p>,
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
  }, [handleDeleteEntry]) as ColumnDef<TFinance>[];

  const allEntries = entries?.pages.flatMap((page) => page.entries) || [];
  return (
    <main className=" container pb-16 pt-8">
      <div className="section-style ">
        <div className="flex items-center justify-between">
          <h2>Finance</h2>
          <AddFinanceSheet>
            <Button>
              <PlusCircle />
              Add Entry
            </Button>
          </AddFinanceSheet>
        </div>

        <div className="mt-8">
          {isLoading ? (
            <Loader />
          ) : (
            <>
              <ReactTable columns={columns} data={allEntries} />
            </>
          )}
        </div>
      </div>
    </main>
  );
}

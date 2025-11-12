"use client";

import useGetAllExpenses from "../_hooks/use-get-all-expenses";
import { useMemo, useState, useCallback } from "react";
import { ColumnDef } from "@tanstack/react-table";

import Loader from "@/components/global/loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ReactSelect from "@/components/ui/react-select";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { TooltipTrigger } from "@radix-ui/react-tooltip";

import useDeleteExpense from "../_hooks/use-delete-expense";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import ReactTable from "@/components/react-table/table";
import useUserCurrencySymbol from "@/helpers/get-user-selected-currency";

// ----------------- MAIN COMPONENT -----------------
export default function AllExpensesTable({
  combineCategories,
}: {
  combineCategories: TExpenseCategory[];
}) {
  const symbol = useUserCurrencySymbol()
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [categoryId, setCategoryId] = useState<string | undefined>("All");
  const { data: expensesData, isLoading } = useGetAllExpenses(
    page,
    limit,
    categoryId === "All" ? undefined : categoryId
  );
  const deleteExpense = useDeleteExpense();

  const handleDeleteExpense = useCallback(
    (expenseId: string) => {
      if (deleteExpense.isPending) return;
      deleteExpense.mutate(expenseId);
    },
    [deleteExpense]
  );

  const columns = useMemo<ColumnDef<TExpense>[]>(
    () => [
      {
        accessorKey: "date",
        header: "Date",
        cell: (info) => (
          <div>{new Date(info.getValue() as string).toLocaleDateString()}</div>
        ),
      },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: (info) => (
          <div className="font-bold">{symbol} {info.getValue() as number}</div>
        ),
      },
      {
        accessorKey: "categoryName",
        header: "Category",
        cell: (info) => {
          const category = combineCategories.find(
            (cat) => cat._id === info.row.original.categoryId
          );
          return (
            <div>
              {category?.icon} {info.getValue() as string}
            </div>
          );
        },
      },
      {
        accessorKey: "description",
        header: "Description",
        cell: (info) => <div>{info.getValue() as string}</div>,
      },
      {
        accessorKey: "paidTo",
        header: "Paid To",
        cell: (info) => <div>{info.getValue() as string}</div>,
      },
      {
        accessorKey: "collectionMode",
        header: "Payment Mode",
        cell: (info) => (
          <Badge variant="outline">{info.getValue() as string}</Badge>
        ),
      },
      {
        accessorKey: "",
        header: "Actions",
        cell: (info) => (
          <TooltipProvider>
            <Tooltip delayDuration={0}>
              <ConfirmationDialog
                onConfirm={() => handleDeleteExpense(info.row.original._id)}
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
                <p className="text-xs">Delete this expense</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ),
      },
    ],
    [handleDeleteExpense, combineCategories]
  );

  // Memoize the table data
  const tableData = useMemo(() => expensesData?.data || [], [expensesData]);

  // Handlers for pagination
  const goToPreviousPage = useCallback(() => {
    setPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const goToNextPage = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  return (
    <section className="space-y-4 mt-6">
      <div className="flex gap-2  sm:justify-between items-center">
        <div className="flex flex-col gap-2 w-1/2 sm:w-auto">
          <Label>Select Category</Label>
          <ReactSelect
            className="w-full md:w-64"
            isClearable={false}
            options={[{ _id: "All", name: "All" }, ...combineCategories].map(
              (option) => ({
                value: option._id,
                label: option.name,
              })
            )}
            onChange={(value) => {
              if (value && "value" in value) {
                setCategoryId(value.value); // Set the category to the selected value
              } else {
                setCategoryId("All"); // Reset category filter
              }
              setPage(1); // Reset page on filter change
            }}
            defaultValue={{ value: categoryId ?? "All", label: "All" }}
            placeholder="Select Category"
          />
        </div>

        <div className="flex flex-col gap-2 w-1/2 sm:w-auto">
          <Label>Items per page</Label>
          <ReactSelect
            isClearable={false}
            onChange={(selectedValue) => {
              if (selectedValue && "value" in selectedValue) {
                setLimit(parseInt(selectedValue.value));
                setPage(1);
              }
            }}
            options={[5, 10, 20, 50].map((s) => ({
              value: s.toString(),
              label: s.toString(),
            }))}
            value={{ value: limit.toString(), label: limit.toString() }}
          />
        </div>
      </div>
      {/* Table */}
      <div className="rounded-md border w-[82vw] sm:w-full">
        {isLoading ? (
          <div className="p-6 flex justify-center">
            <Loader />
          </div>
        ) : (
          <ReactTable columns={columns} data={tableData} />
        )}
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center pt-2">
        <Button
          onClick={goToPreviousPage}
          disabled={!expensesData?.data || expensesData.page === 1}
        >
          Previous
        </Button>
        <Badge variant="secondary" className="text-sm">
          Page {expensesData?.page ?? 1} / {expensesData?.totalPages ?? 1}
        </Badge>
        <Button
          onClick={goToNextPage}
          disabled={
            !expensesData || expensesData.page === expensesData.totalPages
          }
        >
          Next
        </Button>
      </div>
    </section>
  );
}

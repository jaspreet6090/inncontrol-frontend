"use client";

import useGetAllExpenses from "../_hooks/use-get-all-expenses";
import { useMemo, useState, useCallback } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import Loader from "@/components/global/loader";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectItem,
} from "@/components/ui/select";

// ----------------- MAIN COMPONENT -----------------
export default function AllExpensesTable() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { data: expensesData, isLoading } = useGetAllExpenses(page, limit);

  const columns = useMemo<ColumnDef<TExpense>[]>(
    () => [
      {
        accessorKey: "amount",
        header: "Amount",
        cell: (info) => (
          <div className="font-bold">₹ {info.getValue() as number}</div>
        ),
      },
      {
        accessorKey: "categoryName",
        header: "Category",
        cell: (info) => <div>{info.getValue() as string}</div>,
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
        accessorKey: "date",
        header: "Date",
        cell: (info) => (
          <div>{new Date(info.getValue() as string).toLocaleDateString()}</div>
        ),
      },
    ],
    []
  );

  // Memoize the table data
  const tableData = useMemo(() => expensesData?.data || [], [expensesData]);

  // Create the table instance
  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  // Handlers for pagination
  const goToPreviousPage = useCallback(() => {
    setPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const goToNextPage = useCallback(() => {
    setPage((prev) => prev + 1);
  }, []);

  return (
    <section className="space-y-4 mt-6">
    <div className="flex justify-end">
    <Select
        onValueChange={(value) => {
          setLimit(10); // Reset page on filter change
          if (value) {
            setPage(1); // Reset page on filter change
            setLimit(parseInt(value)); // Set the limit to the selected value
          }
        }}
        defaultValue={limit.toString()}
      >
        <SelectTrigger value={limit.toString()} className="w-full md:w-64">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {[5, 10, 20, 50].map((option) => (
            <SelectItem key={option} value={option.toString()}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
      {/* Table */}
      <div className="rounded-md border w-[82vw] sm:w-full">
        {isLoading ? (
          <div className="p-6 flex justify-center">
            <Loader />
          </div>
        ) : (
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      className={cn(
                        "font-bold bg-neutral-100 dark:bg-neutral-900 border-b-2 border-primary"
                      )}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {tableData.length > 0 ? (
                table.getRowModel().rows.map((row, i) => (
                  <TableRow
                    key={row.original._id}
                    className={`${i % 2 === 0 ? "bg-muted/50" : ""} hover:bg-primary/10`}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No data found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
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
